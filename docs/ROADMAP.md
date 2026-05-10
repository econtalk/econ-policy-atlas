# Build roadmap

## Sprint 1: harden the atlas

Deliver:

```text
- 5 tracks with route and timeline
- 120+ clean nodes
- source atlas
- node atlas
- track pages
- validation script
```

Status: complete in this starter.

## Sprint 2: economic policy core pages

Deepen these nodes first:

```text
policy-problem-framing
market-failure-diagnosis
government-failure
policy-instrument-taxonomy
regulatory-impact-analysis
cost-benefit-analysis
program-evaluation
policy-memo-anatomy
```

Add one custom matrix:

```text
policy-instrument × market-failure × evaluation-design
```

## Sprint 3: development finance core pages

Deepen these nodes first:

```text
world-bank-group
ibrd-ida
ifc-private-sector
miga-guarantees
project-cycle
results-framework
development-finance-data-stack
wbg-scorecard
ieg-evaluation
sovereign-debt-sustainability
```

Add custom pages:

```text
project-document-reader
commitment-disbursement-console
wbg-institution-map
results-framework-builder
```

## Sprint 4: causal inference and ML engines

Add custom nodes/pages:

```text
bad-control-workbench
iv-compliance-console
did-event-study-simulator
regularization-bias-console
dml-residualization-workbench
causal-forest-ranking-console
policy-learning-welfare-console
```

## Sprint 5: source-vintage and citation layer

Add:

```text
- source vintage fields
- DOI fields
- data extract date fields
- indicator code fields
- GitHub Actions validation
```

## Sprint 6: authoring pipeline

Move from hand-edited JSON to Markdown/YAML sources.

```text
content/nodes/*.md → scripts/build.mjs → data/*.json
```

Do this only after the schema has stabilized.
