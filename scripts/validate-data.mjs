import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');
const nodes = JSON.parse(fs.readFileSync(path.join(dataDir, 'nodes.json'), 'utf8'));
const edges = JSON.parse(fs.readFileSync(path.join(dataDir, 'edges.json'), 'utf8'));
const papers = JSON.parse(fs.readFileSync(path.join(dataDir, 'papers.json'), 'utf8'));
const tracks = JSON.parse(fs.readFileSync(path.join(dataDir, 'tracks.json'), 'utf8'));
const sources = JSON.parse(fs.readFileSync(path.join(dataDir, 'sources.json'), 'utf8'));

const nodeIds = new Set(nodes.map((n) => n.id));
const paperIds = new Set(papers.map((p) => p.id));
const trackIds = new Set(tracks.map((t) => t.id));
const sourceIds = new Set(sources.map((s) => s.id));
const errors = [];

function checkDuplicates(items, name) {
  const seen = new Set();
  for (const item of items) {
    if (!item.id) errors.push(`${name} missing id`);
    if (seen.has(item.id)) errors.push(`Duplicate ${name} id: ${item.id}`);
    seen.add(item.id);
  }
}
checkDuplicates(nodes, 'node');
checkDuplicates(papers, 'paper');
checkDuplicates(tracks, 'track');
checkDuplicates(sources, 'source');

for (const track of tracks) {
  for (const field of ['id', 'title', 'subtitle', 'description']) {
    if (!track[field]) errors.push(`Track ${track.id || '(missing id)'} missing ${field}`);
  }
  for (const id of track.entryNodes || []) {
    if (!nodeIds.has(id)) errors.push(`Track ${track.id} entryNodes references missing node ${id}`);
  }
  for (const lane of track.route || []) {
    for (const id of lane.ids || []) {
      if (!nodeIds.has(id)) errors.push(`Track ${track.id} route references missing node ${id}`);
    }
  }
}

for (const node of nodes) {
  for (const field of ['id', 'title', 'type', 'track', 'summary', 'thesis', 'question']) {
    if (!node[field]) errors.push(`Node ${node.id || '(missing id)'} missing ${field}`);
  }
  if (!trackIds.has(node.track)) errors.push(`Node ${node.id} has unknown track ${node.track}`);
  for (const field of ['children', 'prerequisites', 'assumptions']) {
    for (const id of node[field] || []) {
      if (!nodeIds.has(id)) errors.push(`Node ${node.id} references missing ${field} node ${id}`);
    }
  }
  for (const id of node.papers || []) {
    if (!paperIds.has(id)) errors.push(`Node ${node.id} references missing paper ${id}`);
  }
  if (['method', 'estimator', 'policy-instrument'].includes(node.type) && (!node.failureModes || node.failureModes.length < 2)) {
    errors.push(`Method/estimator/instrument ${node.id} needs at least two failure modes`);
  }
}

for (const edge of edges) {
  if (!nodeIds.has(edge.source)) errors.push(`Edge source missing: ${edge.source}`);
  if (!nodeIds.has(edge.target)) errors.push(`Edge target missing: ${edge.target}`);
  if (!edge.relation) errors.push(`Edge ${edge.source}->${edge.target} missing relation`);
  if (!edge.why) errors.push(`Edge ${edge.source}->${edge.target} missing why`);
}

for (const paper of papers) {
  for (const field of ['id', 'title', 'authors', 'year', 'venue', 'track', 'why_it_matters', 'url']) {
    if (!paper[field]) errors.push(`Paper/resource ${paper.id || '(missing id)'} missing ${field}`);
  }
  if (!trackIds.has(paper.track)) errors.push(`Paper/resource ${paper.id} has unknown track ${paper.track}`);
}

for (const source of sources) {
  for (const field of ['id', 'title', 'institution', 'type', 'track', 'tier', 'coverage', 'useFor', 'caution', 'url']) {
    if (!source[field]) errors.push(`Source ${source.id || '(missing id)'} missing ${field}`);
  }
  if (!trackIds.has(source.track)) errors.push(`Source ${source.id} has unknown track ${source.track}`);
  for (const id of source.linkedNodes || []) {
    if (!nodeIds.has(id)) errors.push(`Source ${source.id} references missing node ${id}`);
  }
}

const linked = new Set(edges.flatMap((e) => [e.source, e.target]));
for (const node of nodes) {
  if (node.type !== 'track' && !linked.has(node.id)) {
    errors.push(`Orphan node: ${node.id}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${tracks.length} tracks, ${nodes.length} nodes, ${edges.length} edges, ${papers.length} papers/resources, ${sources.length} sources`);
