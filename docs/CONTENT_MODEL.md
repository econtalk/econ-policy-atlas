# Content model

## The canonical page contract

Every method/concept/policy page must answer seven questions.

```text
1. What is the target question?
2. What data structure or source is required?
3. What assumptions or institutional conditions matter?
4. What instrument, estimator, or mechanism is being used?
5. What diagnostic reveals obvious failure?
6. What implementation or political-economy constraint can break it?
7. Which papers/resources are the minimum reading set?
```

If a draft does not answer these, it is not ready.

## Recommended node types

```text
track              top-level route
concept            national accounts, selection bias, public finance
assumption         overlap, parallel trends, exclusion restriction
method             DiD, IV, DML, causal forest
estimator          event study, AIPW, 2SLS
technique          cross-fitting, sample splitting, honesty
framework          policy problem framing, project cycle, results framework
policy-instrument  fiscal policy, industrial policy, social protection
institution        World Bank Group, IBRD/IDA, IFC, MIGA
metric-system      WBG Scorecard
data-source        WDI, IMF data, OECD data
data-layer         development finance data stack
failure-mode       bad controls, Goodhart, commitment-disbursement confusion
simulator          custom interactive workbench
```

## Track spines

### Economic general

```text
economic-data-sources
national-accounts
inflation-labor-growth
open-economy-macro
market-structure
public-finance
distributional-economics
financial-system
imf-data
oecd-data
```

### Economic policy

```text
policy-problem-framing
market-failure-diagnosis
government-failure
policy-instrument-taxonomy
fiscal-policy
monetary-policy-transmission
industrial-policy
competition-policy
labor-market-policy
social-protection
housing-policy
climate-policy
regulatory-impact-analysis
cost-benefit-analysis
program-evaluation
logic-model
result-indicators
policy-memo-anatomy
```

### Development finance

```text
world-bank-group
ibrd-ida
ifc-private-sector
miga-guarantees
mdb-financing-instruments
ida-grants-credits
policy-based-financing
project-cycle
country-partnership-framework
results-framework
wbg-scorecard
ieg-evaluation
development-finance-data-stack
wdi-databank
world-bank-projects-operations
wbg-finances-one
pip-poverty-platform
enterprise-surveys
oda-iati
private-capital-mobilization
sovereign-debt-sustainability
climate-finance
procurement-fiduciary
fiduciary-safeguards-esf
```

### Causal inference

```text
treatment-effects
selection-bias
dag-backdoor
unconfoundedness
overlap-positivity
matching-weighting-aipw
iv-late
difference-in-differences
regression-discontinuity
synthetic-control
sensitivity-analysis
```

### ML in economics

```text
prediction-vs-causation
regularization-bias
nuisance-functions
orthogonal-score
cross-fitting
double-machine-learning
causal-forest
policy-learning
```

## Writing style

Use short modules. Avoid textbook prose.

Bad:

```text
Difference-in-differences is a widely used econometric method...
```

Better:

```text
DiD is credible only if the comparison group supplies the treated group's missing untreated trend.
```

Bad:

```text
The World Bank has many useful data sources...
```

Better:

```text
Projects & Operations tells you approval and documents; Finances One tells you transactions; WDI tells you country context. Do not confuse these layers.
```

## Formula/rule

One formula or rule per node. Put additional derivations in child nodes.

## Source rule

A source card must state:

```text
coverage
useFor
caution
linkedNodes
```

No caution means the source is not ready.

## Paper/resource rule

A paper/resource entry must say why it matters. Citation lists without interpretive function are dead weight.

## Failure mode rule

Every method or policy instrument must list at least two failure modes.

Examples:

```text
DiD: differential trends, anticipation, spillovers, negative weights
IV: weak instruments, invalid exclusion, wrong complier margin
DML: leakage, weak overlap, bad nuisance features, inference neglect
Causal forest: noisy ranking, support violation, split overinterpretation
Development finance: commitment-disbursement confusion, additionality overclaim, greenwashing risk
Economic policy: solutionism, Goodhart, capture risk, target population drift
```
