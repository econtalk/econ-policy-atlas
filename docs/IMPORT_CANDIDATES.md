# Import Atlas Candidates

This is a manual bridge from the private `llm-wiki-work` candidate folder into the public atlas data files.

It does not touch the existing llm-wiki ingest, Obsidian capture, or wiki-writing flow.

## Source

Default candidate folder:

```text
/Users/dreamian2/Documents/llm-wiki-work/70-atlas-candidates
```

Candidate templates live in:

```text
/Users/dreamian2/Documents/llm-wiki-work/templates/atlas-node-candidate.md
/Users/dreamian2/Documents/llm-wiki-work/templates/atlas-source-candidate.md
/Users/dreamian2/Documents/llm-wiki-work/templates/atlas-paper-candidate.md
```

Only files with both of these fields are importable:

```yaml
public: true
classification: public
```

## Dry Run

From the public atlas repo:

```bash
node scripts/import-candidates.mjs
```

This reads candidates and reports what would be imported. It does not write files.

## Write

```bash
node scripts/import-candidates.mjs --write
node scripts/validate-data.mjs
```

Existing IDs are protected by default. To intentionally replace an existing node, source, or paper:

```bash
node scripts/import-candidates.mjs --write --replace
node scripts/validate-data.mjs
```

## Mapping

Node candidates:

```text
requires       -> node.prerequisites + requires edges
feeds          -> node.children + feeds edges
warns_against  -> node.failureModes + warns_against edges
papers         -> node.papers
```

Source candidates:

```text
linked_nodes   -> source.linkedNodes
Coverage       -> source.coverage
Use for        -> source.useFor
Caution        -> source.caution
```

Paper candidates:

```text
linked_nodes       -> paper.topics
Why it matters     -> paper.why_it_matters
Core contribution  -> paper.summary
```

## Safety

Do not place private drafts in `70-atlas-candidates` and rely on `public: false`.
The safer rule is that private or unclear material never enters the candidate folder.

