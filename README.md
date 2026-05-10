# economic policy autodidact atlas

A static, data-driven architecture for an economics, economic policy, development finance, causal inference, and machine learning in economics autodidact site.

This is not a blog template. It is a knowledge atlas. Every major item is a node. Every link is a typed relationship. Every official data source has a coverage/use/caution card.

## Current scope

```text
5 tracks
121 nodes
207 typed edges
46 papers / resources
16 official or institutional source cards
```

Tracks:

```text
economic-general        경제일반
economic-policy         경제정책
development-finance     개발금융 · MDB
causal-inference        causal inference
ml-economics            machine learning in economics
```

## Run locally

```bash
python -m http.server 8000
```

Open:

```text
http://localhost:8000
```

Do not open `index.html` directly from the file system. The site uses `fetch()` to load JSON data.

## Main routes

```text
/                         home and track entry
/atlas/                   searchable global node atlas
/track/?id=<track-id>     track route, timeline, source layer, matrix
/node/?id=<node-id>       node deep page
/compare/?ids=a,b,c       comparison view
/sources/                 official data/source atlas
/workbench/               development finance toy workbench
```

## Edit content

Start with these files:

```text
data/nodes.json
data/edges.json
data/papers.json
data/sources.json
data/tracks.json
```

Then run:

```bash
node scripts/validate-data.mjs
```

The validator checks duplicate IDs, missing node references, missing paper references, source-linked nodes, track route nodes, orphan nodes, and missing edge explanations.

## Import candidate notes

Clean public candidates can be staged outside this repo in:

```text
/Users/dreamian2/Documents/llm-wiki-work/70-atlas-candidates
```

Preview an import without writing:

```bash
node scripts/import-candidates.mjs
```

Write public candidates into `data/*.json`, then validate:

```bash
node scripts/import-candidates.mjs --write
node scripts/validate-data.mjs
```

See [docs/IMPORT_CANDIDATES.md](docs/IMPORT_CANDIDATES.md) for the safety boundary and field mapping.

## Sync Notion roadmap

Notion is only an editorial dashboard. It is not the content source.

Preview Git metadata rows:

```bash
node scripts/sync-notion-roadmap.mjs
```

Write to the configured Notion data source:

```bash
NOTION_TOKEN="secret_..." NOTION_ATLAS_ROADMAP_DATA_SOURCE_ID="..." \
  node scripts/sync-notion-roadmap.mjs --write
```

See [docs/NOTION_ROADMAP_SYNC.md](docs/NOTION_ROADMAP_SYNC.md) for setup and boundaries.

## Design rule

Every link must represent a typed relationship between stable node IDs. Do not accumulate random hyperlinks.

## Expansion rule

Add nodes first, pages second. A custom page is justified only when a node needs an interactive simulator or matrix that cannot be rendered by the generic node page.
