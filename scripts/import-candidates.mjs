import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');
const defaultCandidateRoot = '/Users/dreamian2/Documents/llm-wiki-work/70-atlas-candidates';

const args = process.argv.slice(2);
const write = args.includes('--write');
const replace = args.includes('--replace');
const candidateRoot = path.resolve(args.find((arg) => !arg.startsWith('--')) || defaultCandidateRoot);

const validTracks = new Set(readJson('tracks.json').map((track) => track.id));
const nodes = readJson('nodes.json');
const edges = readJson('edges.json');
const papers = readJson('papers.json');
const sources = readJson('sources.json');

const nodeIds = new Set(nodes.map((node) => node.id));
const paperIds = new Set(papers.map((paper) => paper.id));
const sourceIds = new Set(sources.map((source) => source.id));

const incoming = {
  nodes: [],
  edges: [],
  papers: [],
  sources: [],
};
const errors = [];
const warnings = [];

if (!fs.existsSync(candidateRoot)) {
  fail(`Candidate root does not exist: ${candidateRoot}`);
}

for (const filePath of walkMarkdown(candidateRoot)) {
  const relPath = path.relative(candidateRoot, filePath);
  if (path.basename(filePath).toLowerCase() === 'readme.md') continue;

  const parsed = parseCandidate(filePath);
  if (parsed.frontmatter.public !== true || parsed.frontmatter.classification !== 'public') {
    errors.push(`${relPath}: candidate must set public: true and classification: public`);
    continue;
  }

  const kind = kindFor(relPath, parsed.frontmatter);
  if (kind === 'source') {
    incoming.sources.push(sourceFromCandidate(parsed, relPath));
  } else if (kind === 'paper') {
    incoming.papers.push(paperFromCandidate(parsed, relPath));
  } else {
    const { node, generatedEdges } = nodeFromCandidate(parsed, relPath);
    incoming.nodes.push(node);
    incoming.edges.push(...generatedEdges);
  }
}

checkIncoming();

if (errors.length) {
  fail(errors.join('\n'));
}

const nextNodes = mergeById(nodes, incoming.nodes, nodeIds, 'node');
const nextPapers = mergeById(papers, incoming.papers, paperIds, 'paper/resource');
const nextSources = mergeById(sources, incoming.sources, sourceIds, 'source');
const nextEdges = mergeEdges(edges, incoming.edges);

if (errors.length) {
  fail(errors.join('\n'));
}

const summary = [
  `Candidate root: ${candidateRoot}`,
  `Mode: ${write ? 'write' : 'dry-run'}`,
  `Replace existing IDs: ${replace ? 'yes' : 'no'}`,
  `Node candidates: ${incoming.nodes.length}`,
  `Generated edges: ${incoming.edges.length}`,
  `Source candidates: ${incoming.sources.length}`,
  `Paper/resource candidates: ${incoming.papers.length}`,
];

if (warnings.length) {
  summary.push('', 'Warnings:', ...warnings.map((warning) => `- ${warning}`));
}

if (write) {
  writeJson('nodes.json', nextNodes);
  writeJson('edges.json', nextEdges);
  writeJson('papers.json', nextPapers);
  writeJson('sources.json', nextSources);
  summary.push('', 'Wrote data/nodes.json, data/edges.json, data/papers.json, and data/sources.json.');
} else {
  summary.push('', 'No files written. Re-run with --write to update atlas data.');
}

console.log(summary.join('\n'));

function readJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8'));
}

function writeJson(filename, value) {
  fs.writeFileSync(path.join(dataDir, filename), `${JSON.stringify(value, null, 2)}\n`);
}

function* walkMarkdown(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walkMarkdown(fullPath);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      yield fullPath;
    }
  }
}

function parseCandidate(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { frontmatter: {}, sections: sectionMap(text), filePath };
  }
  return {
    frontmatter: parseFrontmatter(match[1]),
    sections: sectionMap(match[2]),
    filePath,
  };
}

function parseFrontmatter(source) {
  const result = {};
  const lines = source.split(/\r?\n/);
  let currentKey = null;

  for (const line of lines) {
    if (!line.trim()) continue;

    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentKey) {
      if (!Array.isArray(result[currentKey])) result[currentKey] = [];
      result[currentKey].push(parseScalar(listMatch[1]));
      continue;
    }

    const keyMatch = line.match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
    if (!keyMatch) continue;

    const [, key, rawValue = ''] = keyMatch;
    currentKey = key;
    const value = rawValue.trim();
    result[key] = value === '' ? '' : parseScalar(value);
  }

  return result;
}

function parseScalar(value) {
  const trimmed = value.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === '[]') return [];
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((part) => parseScalar(part.trim().replace(/^['"]|['"]$/g, '')));
  }
  return trimmed.replace(/^['"]|['"]$/g, '');
}

function sectionMap(markdown) {
  const sections = new Map();
  const lines = markdown.split(/\r?\n/);
  let current = 'Body';
  let buffer = [];

  function flush() {
    const body = buffer.join('\n').trim();
    if (body) sections.set(current, body);
    buffer = [];
  }

  for (const line of lines) {
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flush();
      current = heading[2].trim();
    } else {
      buffer.push(line);
    }
  }
  flush();
  return sections;
}

function kindFor(relPath, frontmatter) {
  const topDir = relPath.split(path.sep)[0];
  if (topDir === 'sources' || frontmatter.type === 'source') return 'source';
  if (topDir === 'papers' || frontmatter.type === 'paper') return 'paper';
  return 'node';
}

function nodeFromCandidate(candidate, relPath) {
  const fm = candidate.frontmatter;
  requireFields(fm, ['id', 'title', 'type', 'track'], relPath);
  requireTrack(fm.track, relPath);

  const sections = candidate.sections;
  const thesis = fm.thesis || sectionText(sections, 'Thesis');
  const question = fm.question || sectionText(sections, 'Question');
  if (!thesis) errors.push(`${relPath}: node candidate needs thesis in frontmatter or # Thesis`);
  if (!question) errors.push(`${relPath}: node candidate needs question in frontmatter or ## Question`);

  const requires = asArray(fm.requires);
  const feeds = asArray(fm.feeds);
  const warnsAgainst = asArray(fm.warns_against);

  const node = compactObject({
    id: fm.id,
    title: fm.title,
    type: fm.type,
    track: fm.track,
    status: fm.status || 'draft',
    summary: fm.summary || firstSentence(thesis),
    thesis,
    question,
    formula: fm.formula || sectionText(sections, 'Formula / Framework'),
    sections: bodySections(sections),
    children: asArray(fm.children).concat(feeds),
    prerequisites: asArray(fm.prerequisites).concat(requires),
    assumptions: asArray(fm.assumptions),
    failureModes: asArray(fm.failureModes).concat(warnsAgainst),
    papers: asArray(fm.papers),
  });

  const generatedEdges = [
    ...requires.map((target) => edge(fm.id, target, 'requires')),
    ...feeds.map((target) => edge(fm.id, target, 'feeds')),
    ...warnsAgainst.map((target) => edge(fm.id, target, 'warns_against')),
  ];

  return { node, generatedEdges };
}

function sourceFromCandidate(candidate, relPath) {
  const fm = candidate.frontmatter;
  requireFields(fm, ['id', 'title', 'institution', 'type', 'track', 'tier', 'url'], relPath);
  requireTrack(fm.track, relPath);

  return compactObject({
    id: fm.id,
    title: fm.title,
    institution: fm.institution,
    type: fm.type,
    track: fm.track,
    tier: fm.tier,
    coverage: fm.coverage || sectionText(candidate.sections, 'Coverage'),
    useFor: fm.useFor || fm.use_for || sectionText(candidate.sections, 'Use for'),
    caution: fm.caution || sectionText(candidate.sections, 'Caution'),
    url: fm.url,
    linkedNodes: asArray(fm.linkedNodes).concat(asArray(fm.linked_nodes)),
  });
}

function paperFromCandidate(candidate, relPath) {
  const fm = candidate.frontmatter;
  requireFields(fm, ['id', 'title', 'authors', 'year', 'venue', 'track', 'url'], relPath);
  requireTrack(fm.track, relPath);

  return compactObject({
    id: fm.id,
    title: fm.title,
    authors: asArray(fm.authors).length ? asArray(fm.authors).join(', ') : fm.authors,
    year: Number(fm.year),
    venue: fm.venue,
    type: fm.type || 'paper',
    track: fm.track,
    topics: asArray(fm.topics).concat(asArray(fm.linked_nodes)),
    summary: fm.summary || sectionText(candidate.sections, 'Core contribution'),
    why_it_matters: fm.why_it_matters || sectionText(candidate.sections, 'Why it matters'),
    url: fm.url,
  });
}

function bodySections(sections) {
  const excluded = new Set(['Body', 'Thesis', 'Question', 'Formula / Framework', 'Failure modes', 'Links']);
  return [...sections.entries()]
    .filter(([heading, body]) => !excluded.has(heading) && body.trim())
    .map(([heading, body]) => ({ heading, body }));
}

function sectionText(sections, heading) {
  return sections.get(heading) || '';
}

function asArray(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (value === undefined || value === null || value === '') return [];
  return [value];
}

function firstSentence(text) {
  if (!text) return '';
  const sentence = text.split(/(?<=[.!?。])\s+/)[0].trim();
  return sentence || text.trim();
}

function compactObject(value) {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => {
      if (entry === undefined || entry === null || entry === '') return false;
      if (Array.isArray(entry) && entry.length === 0) return false;
      return true;
    }),
  );
}

function edge(source, target, relation) {
  return {
    source,
    target,
    relation,
    why: 'Imported from atlas candidate metadata.',
  };
}

function requireFields(frontmatter, fields, relPath) {
  for (const field of fields) {
    if (frontmatter[field] === undefined || frontmatter[field] === '') {
      errors.push(`${relPath}: missing required field ${field}`);
    }
  }
}

function requireTrack(track, relPath) {
  if (track && !validTracks.has(track)) {
    errors.push(`${relPath}: unknown track ${track}`);
  }
}

function checkIncoming() {
  const seen = new Set();
  for (const [name, items] of [
    ['node', incoming.nodes],
    ['paper/resource', incoming.papers],
    ['source', incoming.sources],
  ]) {
    for (const item of items) {
      if (seen.has(`${name}:${item.id}`)) errors.push(`Duplicate incoming ${name} id: ${item.id}`);
      seen.add(`${name}:${item.id}`);
    }
  }

  const allNodeIds = new Set([...nodeIds, ...incoming.nodes.map((node) => node.id)]);
  const allPaperIds = new Set([...paperIds, ...incoming.papers.map((paper) => paper.id)]);

  for (const node of incoming.nodes) {
    for (const id of node.prerequisites || []) {
      if (!allNodeIds.has(id)) warnings.push(`Node ${node.id} prerequisites reference missing node ${id}`);
    }
    for (const id of node.children || []) {
      if (!allNodeIds.has(id)) warnings.push(`Node ${node.id} children reference missing node ${id}`);
    }
    for (const id of node.assumptions || []) {
      if (!allNodeIds.has(id)) warnings.push(`Node ${node.id} assumptions reference missing node ${id}`);
    }
    for (const id of node.papers || []) {
      if (!allPaperIds.has(id)) warnings.push(`Node ${node.id} papers reference missing paper/resource ${id}`);
    }
  }

  for (const source of incoming.sources) {
    for (const id of source.linkedNodes || []) {
      if (!allNodeIds.has(id)) warnings.push(`Source ${source.id} linkedNodes reference missing node ${id}`);
    }
  }

  for (const edgeItem of incoming.edges) {
    if (!allNodeIds.has(edgeItem.source)) warnings.push(`Generated edge references missing source node ${edgeItem.source}`);
    if (!allNodeIds.has(edgeItem.target)) warnings.push(`Generated edge references missing target node ${edgeItem.target}`);
  }
}

function mergeById(existing, additions, existingIds, label) {
  const result = [...existing];
  const indexById = new Map(result.map((item, index) => [item.id, index]));

  for (const item of additions) {
    if (existingIds.has(item.id) && !replace) {
      errors.push(`${label} already exists: ${item.id}. Use --replace to update it.`);
      continue;
    }

    if (indexById.has(item.id)) {
      result[indexById.get(item.id)] = item;
    } else {
      indexById.set(item.id, result.length);
      result.push(item);
    }
  }

  return result;
}

function mergeEdges(existing, additions) {
  const key = (edgeItem) => `${edgeItem.source}\u0000${edgeItem.target}\u0000${edgeItem.relation}`;
  const result = [...existing];
  const seen = new Set(existing.map(key));
  for (const edgeItem of additions) {
    if (!seen.has(key(edgeItem))) {
      seen.add(key(edgeItem));
      result.push(edgeItem);
    }
  }
  return result;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
