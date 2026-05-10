# Architecture: economic policy autodidact atlas

## 0. Design position

This site is not a blog, wiki, or course note dump. It is a static knowledge graph rendered as pages.

The reference pattern is an atlas page: a conceptual map, layered evidence, a timeline, a matrix, a searchable publication/source layer, and expandable detail. For economics and policy, the equivalent structure is:

```text
question → concept → data source → policy instrument → identification/evaluation → implementation risk → failure mode → paper/resource
```

For development finance, the structure is:

```text
institution → financing instrument → country context → project cycle → results framework → finance data → evaluation → risk
```

If the site grows as essays, it will become unmaintainable. If it grows as nodes and edges, it can scale.

## 1. Core routing

```text
/                         home, track entry, source strip
/atlas/                   global searchable atlas
/track/?id=<track-id>     track route, timeline, source layer, matrix
/node/?id=<node-id>       every concept, method, assumption, failure mode, institution, or data source
/compare/?ids=a,b,c       comparison table
/sources/                 official data/source atlas
/workbench/               interactive development finance instrument-choice console
/docs/ARCHITECTURE.md     architecture note
/docs/CONTENT_MODEL.md    authoring rules
/docs/PATTERN_AUDIT.md    reference-site pattern mapping
```

Query-string routes are intentional. GitHub Pages serves static HTML files, and the browser renders selected nodes from JSON.

## 2. Data-first model

All expandable content lives in data files:

```text
data/nodes.json     concepts, methods, assumptions, techniques, failure modes, institutions, policy instruments
data/edges.json     typed relations between nodes
data/papers.json    paper/resource metadata and why-it-matters notes
data/sources.json   official/institutional source cards
data/tracks.json    top-level track metadata, route, timeline
```

The page renderer reads these files. This prevents hand-coded one-off pages from fragmenting the site.

## 3. Tracks

```text
economic-general
  National accounts, macro indicators, market structure, public finance, distribution, financial system.

economic-policy
  Problem framing, market/government failure, instruments, CBA, RIA, program evaluation, policy memo writing.

development-finance
  World Bank Group, IBRD/IDA, IFC, MIGA, MDB instruments, project cycle, scorecard, IEG, WDI, Projects & Operations, Finances One.

causal-inference
  Estimands, assumptions, designs, diagnostics, failure modes.

ml-economics
  Prediction/causation, nuisance functions, DML, causal forest, policy learning.
```

The first three are the content spine. The last two are the analytical engine.

## 4. Node contract

Every node must have:

```text
id              stable lowercase identifier
title           display title
type            track | concept | assumption | method | estimator | technique | framework | policy-instrument | institution | data-source | data-layer | metric-system | failure-mode | simulator
track           one of the five track IDs
summary         one-sentence summary
thesis          the sharp claim of the page
question        the question the node answers
formula         optional; key equation/rule only
sections        short modules, not a long essay
children        downstream nodes
prerequisites   upstream nodes
assumptions     required assumptions
failureModes    explicit failure tags
papers          connected paper/resource IDs
```

## 5. Source contract

Every source card must have:

```text
id
institution
type
track
tier
coverage
useFor
caution
url
linkedNodes
```

This is not decoration. Economics/policy content becomes unreliable when data sources are treated as generic links. Each source must state what it covers, what it is good for, and how it misleads careless readers.

## 6. Edge semantics

Do not use generic links. Use typed edges.

```text
contains        track or framework contains node
requires        method requires assumption / prerequisite
feeds           concept or technique feeds another method
implements      estimator/simulator implements a design idea
extends_to      older method extends into newer method
warns_against   concept points to failure mode
motivates       failure or limitation motivates another idea
adjacent        related, but not a strict prerequisite
measures        data source or indicator measures concept
uses            framework uses source/method/instrument
```

This is what lets additional information accumulate without chaos.

## 7. Page types

### Track page

Purpose: orientation.

Modules:

```text
- entry nodes
- recommended route
- timeline / reading sequence
- track matrix
- official sources
- representative papers/resources
```

### Atlas page

Purpose: exploration.

Modules:

```text
- search and filters
- node cards
- selected detail panel
- relation/source matrix
- knowledge stack
```

### Node page

Purpose: deep explanation.

Modules:

```text
- thesis
- question
- formula/rule
- sections
- children
- prerequisites
- assumptions
- failure modes
- graph edges
- official/institutional sources
- papers/resources
- knowledge stack
```

### Source page

Purpose: source discipline.

Modules:

```text
- source search/filter
- coverage
- use case
- caution
- linked nodes
```

### Custom simulator page

Purpose: interactivity.

Use only when the node needs more than text. Keep the node metadata in `nodes.json`, then create a custom renderer or custom page that references that node ID.

## 8. Accumulation mechanism

There are four levels of accumulation.

### Level 1: structural accumulation

Add nodes and edges. This increases the map without changing page code.

### Level 2: reader accumulation

The browser stores recently visited node IDs in `localStorage` as the knowledge stack. This gives the reader a persistent trail without a backend.

### Level 3: evidence accumulation

Add papers/resources to `papers.json`, then connect them to nodes via `papers` arrays. A paper can support multiple nodes.

### Level 4: source accumulation

Add official sources to `sources.json`, then link them to nodes. This separates data reliability from literature review.

## 9. Authoring workflow

For every new page:

```text
1. Create or update node in data/nodes.json.
2. Add typed edges in data/edges.json.
3. Add representative papers/resources in data/papers.json.
4. Add official source cards in data/sources.json if applicable.
5. Run scripts/validate-data.mjs.
6. Open /atlas/ and inspect orphan nodes.
7. Only then write custom simulator code if needed.
```

## 10. Non-negotiable constraints

- No orphan nodes.
- No untyped links.
- No method page without assumptions.
- No policy instrument page without failure modes.
- No development finance page without source and transaction-type discipline.
- No causal estimator page without failure modes.
- No ML page that fails to separate prediction target, causal target, nuisance function, and policy rule.
- No paper/resource list without a `why_it_matters` note.
- No data source without coverage/use/caution.

## 11. Scaling path

```text
Phase 1: static JSON + client rendering
Phase 2: Markdown/YAML authoring compiled into JSON
Phase 3: full-text search index
Phase 4: custom simulators per method family
Phase 5: DOI/API metadata ingestion and source-vintage tracking
```

Do not jump to Phase 3 before Phase 1 has at least 50 clean nodes.
