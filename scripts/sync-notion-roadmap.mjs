import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');

const args = process.argv.slice(2);
const write = args.includes('--write');
const updateEditorial = args.includes('--update-editorial');
const limitArg = args.find((arg) => arg.startsWith('--limit='));
const limit = limitArg ? Number(limitArg.split('=')[1]) : null;

const notionToken = process.env.NOTION_TOKEN || process.env.NOTION_API_KEY;
const dataSourceId = normalizeDataSourceId(process.env.NOTION_ATLAS_ROADMAP_DATA_SOURCE_ID);
const notionVersion = process.env.NOTION_VERSION || '2026-03-11';
const repoUrl = process.env.ATLAS_REPO_URL || 'https://github.com/econtalk/econ-policy-atlas';
const pagesBaseUrl = process.env.ATLAS_PAGES_URL || 'https://econtalk.github.io/econ-policy-atlas';

const rows = buildRows().slice(0, limit || undefined);

if (!write) {
  console.log([
    'Mode: dry-run',
    `Rows ready: ${rows.length}`,
    `Validation: ${validationStatus()}`,
    '',
    'Sample:',
    JSON.stringify(rows.slice(0, 5), null, 2),
    '',
    'No Notion changes made. Re-run with --write and NOTION_TOKEN + NOTION_ATLAS_ROADMAP_DATA_SOURCE_ID.',
  ].join('\n'));
  process.exit(0);
}

if (!notionToken) fail('Missing NOTION_TOKEN or NOTION_API_KEY.');
if (!dataSourceId) fail('Missing NOTION_ATLAS_ROADMAP_DATA_SOURCE_ID.');

const existing = await loadExistingRows();
let created = 0;
let updated = 0;

for (const row of rows) {
  const key = rowKey(row);
  const pageId = existing.get(key);
  if (pageId) {
    await notionRequest(`/v1/pages/${pageId}`, {
      method: 'PATCH',
      body: { properties: propertiesFor(row, { updateEditorial }) },
    });
    updated += 1;
  } else {
    await notionRequest('/v1/pages', {
      method: 'POST',
      body: {
        parent: { data_source_id: dataSourceId },
        properties: propertiesFor(row, { updateEditorial: true }),
      },
    });
    created += 1;
  }
  await delay(350);
}

console.log(`Synced ${rows.length} rows to Notion. Created: ${created}. Updated: ${updated}.`);

function buildRows() {
  const validation = validationStatus();
  const nodes = readJson('nodes.json').map((node) => ({
    name: node.title,
    nodeId: node.id,
    kind: 'node',
    track: node.track,
    status: 'published',
    publicClearance: 'checked',
    risk: 'none',
    validation,
    gitPath: 'data/nodes.json',
    pagesUrl: node.type === 'track'
      ? `${pagesBaseUrl}/track/?id=${encodeURIComponent(node.id)}`
      : `${pagesBaseUrl}/node/?id=${encodeURIComponent(node.id)}`,
    nextAction: '',
  }));

  const sources = readJson('sources.json').map((source) => ({
    name: source.title,
    nodeId: source.id,
    kind: 'source',
    track: source.track,
    status: 'published',
    publicClearance: 'checked',
    risk: 'source',
    validation,
    gitPath: 'data/sources.json',
    pagesUrl: `${pagesBaseUrl}/sources/`,
    nextAction: '',
  }));

  const papers = readJson('papers.json').map((paper) => ({
    name: paper.title,
    nodeId: paper.id,
    kind: 'paper',
    track: paper.track,
    status: 'published',
    publicClearance: 'checked',
    risk: 'factual',
    validation,
    gitPath: 'data/papers.json',
    pagesUrl: `${pagesBaseUrl}/atlas/`,
    nextAction: '',
  }));

  return [...nodes, ...sources, ...papers].map((row) => {
    const commit = lastCommitFor(row.gitPath);
    return {
      ...row,
      gitSha: commit.sha,
      lastCommit: commit.date,
      repoUrl: `${repoUrl}/blob/main/${row.gitPath}`,
    };
  });
}

function readJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8'));
}

function normalizeDataSourceId(value) {
  return value?.replace(/^collection:\/\//, '') || '';
}

function validationStatus() {
  try {
    execFileSync('node', ['scripts/validate-data.mjs'], {
      cwd: root,
      stdio: 'pipe',
      encoding: 'utf8',
    });
    return 'pass';
  } catch {
    return 'fail';
  }
}

function lastCommitFor(relPath) {
  try {
    const output = execFileSync('git', ['log', '-1', '--format=%H%x09%cI', '--', relPath], {
      cwd: root,
      stdio: 'pipe',
      encoding: 'utf8',
    }).trim();
    const [sha, date] = output.split('\t');
    return { sha: sha || '', date: date || '' };
  } catch {
    return { sha: '', date: '' };
  }
}

async function loadExistingRows() {
  const existing = new Map();
  let startCursor = undefined;

  do {
    const body = {
      page_size: 100,
      result_type: 'page',
      ...(startCursor ? { start_cursor: startCursor } : {}),
    };
    const response = await notionRequest(`/v1/data_sources/${dataSourceId}/query`, {
      method: 'POST',
      body,
    });
    for (const page of response.results || []) {
      const nodeId = richText(page.properties?.['Node ID']);
      const type = selectName(page.properties?.Type);
      if (nodeId && type) existing.set(`${type}:${nodeId}`, page.id);
    }
    startCursor = response.next_cursor || undefined;
  } while (startCursor);

  return existing;
}

async function notionRequest(endpoint, { method, body }) {
  const response = await fetch(`https://api.notion.com${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${notionToken}`,
      'Notion-Version': notionVersion,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${method} ${endpoint} failed: ${response.status} ${text}`);
  }

  return response.json();
}

function propertiesFor(row, { updateEditorial }) {
  const properties = {
    Name: title(row.name),
    'Node ID': rich(row.nodeId),
    Track: select(row.track),
    Type: select(row.kind),
    'Git Path': rich(row.gitPath),
    'Git SHA': rich(row.gitSha),
    'Last Commit': date(row.lastCommit),
    'Repo URL': url(row.repoUrl),
    'Pages URL': url(row.pagesUrl),
    Validation: select(row.validation),
  };

  if (updateEditorial) {
    properties.Status = select(row.status);
    properties['Public Clearance'] = select(row.publicClearance);
    properties.Risk = select(row.risk);
    properties['Next Action'] = rich(row.nextAction);
  }

  return Object.fromEntries(Object.entries(properties).filter(([, value]) => value !== undefined));
}

function title(content) {
  return { title: [{ text: { content: truncate(content, 2000) } }] };
}

function rich(content) {
  return { rich_text: content ? [{ text: { content: truncate(String(content), 2000) } }] : [] };
}

function select(name) {
  return name ? { select: { name } } : undefined;
}

function date(value) {
  return value ? { date: { start: value } } : undefined;
}

function url(value) {
  return value ? { url: value } : undefined;
}

function richText(property) {
  return property?.rich_text?.map((part) => part.plain_text).join('') || '';
}

function selectName(property) {
  return property?.select?.name || '';
}

function rowKey(row) {
  return `${row.kind}:${row.nodeId}`;
}

function truncate(value, maxLength) {
  return value.length > maxLength ? value.slice(0, maxLength - 1) : value;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
