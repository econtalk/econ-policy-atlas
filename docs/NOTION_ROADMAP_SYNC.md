# Notion Roadmap Sync

Notion is an editorial dashboard only. Atlas content remains in Markdown/JSON/Git.

## What Syncs

The sync script sends public atlas metadata to an `Atlas Roadmap` Notion data source:

```text
Name
Node ID
Track
Type
Status
Public Clearance
Risk
Next Action
Git Path
Git SHA
Last Commit
Repo URL
Pages URL
Validation
```

For existing rows, the script updates Git and validation metadata while preserving editorial fields such as `Status`, `Risk`, `Public Clearance`, and `Next Action`.

## Requirements

Create a Notion integration token with access to the `Atlas Roadmap` data source.

Set these environment variables locally:

```bash
export NOTION_TOKEN="secret_..."
export NOTION_ATLAS_ROADMAP_DATA_SOURCE_ID="..."
```

Optional:

```bash
export ATLAS_REPO_URL="https://github.com/econtalk/econ-policy-atlas"
export ATLAS_PAGES_URL="https://econtalk.github.io/econ-policy-atlas"
export NOTION_VERSION="2026-03-11"
```

Do not commit `.env` files.

## Dry Run

```bash
node scripts/sync-notion-roadmap.mjs
```

This builds rows and prints a sample without touching Notion.

## Write

```bash
node scripts/sync-notion-roadmap.mjs --write
```

To test a small batch:

```bash
node scripts/sync-notion-roadmap.mjs --write --limit=5
```

To intentionally refresh editorial defaults too:

```bash
node scripts/sync-notion-roadmap.mjs --write --update-editorial
```

## Boundary

This script never reads from Notion as a content source. It only queries existing rows for upsert keys and writes Git-derived metadata into the dashboard.

