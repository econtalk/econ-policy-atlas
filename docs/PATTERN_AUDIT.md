# Pattern audit: reference site → economic policy atlas

This file records which patterns were copied from the reference style and how they were translated.

## 1. Card-based home

Reference pattern: the home page is not a chronological blog. It is a card-based track map.

Applied here:

```text
Home → five track cards
- 경제일반
- 경제정책
- 개발금융 · MDB
- Causal Inference
- Machine Learning in Economics
```

## 2. Deep page as atlas, not essay

Reference pattern: ASD cohort page stacks cohort logic, phenotypes, genomic layers, evidence layers, timeline, matrix, and paper table.

Applied here:

```text
Track page → route + timeline + node matrix + official source layer + paper/resource layer
Node page  → thesis + question + route links + failure modes + graph edges + sources + papers
```

## 3. Evidence/source ladder

Reference pattern: pages distinguish evidence layers instead of dumping references.

Applied here:

```text
data/sources.json
- coverage
- useFor
- caution
- linkedNodes
```

This is especially important for World Bank, IMF, OECD, IATI, and IEG material.

## 4. Matrix view

Reference pattern: cohort × evidence matrix.

Applied here:

```text
Atlas matrix: node × relation × source
Track matrix: node × type × question × source count × edge count
Workbench matrix: finance dimension × value × linked node × decision effect
```

## 5. Timeline / reading sequence

Reference pattern: timeline blocks provide orientation.

Applied here:

```text
tracks.json.timeline
```

Each track has a recommended sequence rather than a flat list of topics.

## 6. Interactive console

Reference pattern: method pages use sliders and toy models to make hidden structure visible.

Applied here:

```text
/workbench/
```

The first custom page is a development finance instrument-choice console. It uses toy sliders for debt risk, revenue potential, public-good externality, capacity, and climate MRV.

## 7. Paper/resource atlas

Reference pattern: publication rows are not decorative; they support the concept map.

Applied here:

```text
data/papers.json
```

Each paper/resource has `why_it_matters`. A source without interpretive value is not included.

## 8. Knowledge stack

Reference pattern extended: the original pages provide many internal links; this starter adds localStorage trail memory.

Applied here:

```text
Knowledge stack
```

The reader's recently opened nodes persist across the static site without a backend.

## 9. Static-first architecture

Reference pattern: static HTML/JS pages deployed as GitHub Pages.

Applied here:

```text
HTML + CSS + JavaScript + JSON
```

No backend, no database, no framework dependency.
