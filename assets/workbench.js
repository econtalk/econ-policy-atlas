(async function () {
  const data = await Knowledge.load();
  const controlsEl = document.querySelector('[data-controls]');
  const outputEl = document.querySelector('[data-output]');
  const matrixEl = document.querySelector('[data-matrix]');
  const sourcesEl = document.querySelector('[data-sources]');

  const controls = [
    { id: 'debtRisk', label: 'Debt distress risk', min: 0, max: 100, value: 60, low: 'low', high: 'high' },
    { id: 'revenue', label: 'Private revenue potential', min: 0, max: 100, value: 45, low: 'weak', high: 'strong' },
    { id: 'publicGood', label: 'Public-good externality', min: 0, max: 100, value: 70, low: 'private', high: 'public' },
    { id: 'capacity', label: 'Implementation capacity', min: 0, max: 100, value: 50, low: 'thin', high: 'strong' },
    { id: 'climateMRV', label: 'Climate MRV strength', min: 0, max: 100, value: 40, low: 'weak', high: 'credible' }
  ];
  const state = Object.fromEntries(controls.map((c) => [c.id, c.value]));

  controlsEl.innerHTML = controls.map((control) => `<label class="slider-row">
    <span><strong>${Knowledge.escapeHtml(control.label)}</strong><br><small class="muted">${Knowledge.escapeHtml(control.low)} ↔ ${Knowledge.escapeHtml(control.high)}</small></span>
    <input type="range" min="${control.min}" max="${control.max}" value="${control.value}" data-control="${control.id}">
    <output data-value="${control.id}">${control.value}</output>
  </label>`).join('');

  function score() {
    const grant = Math.max(0, state.debtRisk * 0.45 + state.publicGood * 0.35 - state.revenue * 0.20);
    const sovereign = Math.max(0, (100 - state.debtRisk) * 0.35 + state.publicGood * 0.25 + state.capacity * 0.20);
    const dpf = Math.max(0, state.capacity * 0.35 + (100 - state.debtRisk) * 0.25 + state.publicGood * 0.10);
    const ifc = Math.max(0, state.revenue * 0.55 + state.capacity * 0.20 - state.debtRisk * 0.10);
    const miga = Math.max(0, state.revenue * 0.35 + (100 - state.capacity) * 0.25 + state.debtRisk * 0.15);
    const climate = Math.max(0, state.climateMRV * 0.35 + state.publicGood * 0.25 - (100 - state.climateMRV) * 0.10);
    return { grant, sovereign, dpf, ifc, miga, climate };
  }

  function pct(x) {
    return `${Math.round(Math.max(0, Math.min(100, x)))}%`;
  }

  function recommendation(scores) {
    const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const top = ranked[0][0];
    const labels = {
      grant: 'IDA grant / concessional window + technical assistance',
      sovereign: 'IBRD/IDA investment project financing',
      dpf: 'Development policy financing with prior actions',
      ifc: 'IFC investment / advisory with additionality test',
      miga: 'MIGA guarantee / risk mitigation',
      climate: 'Climate finance component with MRV discipline'
    };
    return labels[top];
  }

  function warnings() {
    const w = [];
    if (state.debtRisk > 70) w.push(['debt-distress-neglect', 'High debt risk: lending recommendation needs DSA and grant/concessionality check.']);
    if (state.revenue > 65 && state.publicGood > 65) w.push(['additionality-overclaim', 'Hybrid public/private claim: prove additionality; do not treat private revenue as development impact.']);
    if (state.capacity < 35) w.push(['implementation-neglect', 'Weak implementation capacity: procurement, fiduciary, and TA sequencing must be explicit.']);
    if (state.climateMRV < 45 && state.publicGood > 60) w.push(['greenwashing-risk', 'Climate/public-good claim with weak MRV: greenwashing risk.']);
    if (state.revenue < 35 && state.publicGood < 35) w.push(['instrument-before-diagnosis', 'Neither public-good nor revenue logic is strong. Problem framing is not ready.']);
    return w;
  }

  function render() {
    const scores = score();
    const rec = recommendation(scores);
    const warn = warnings();
    outputEl.innerHTML = `<h2>Instrument signal</h2>
      <div class="callout"><strong>Suggested direction.</strong> ${Knowledge.escapeHtml(rec)}</div>
      <hr>
      <div class="bar-list">${Object.entries(scores).map(([key, value]) => `<div class="bar-row"><span>${Knowledge.escapeHtml(key)}</span><div class="bar"><i style="width:${pct(value)}"></i></div><strong>${pct(value)}</strong></div>`).join('')}</div>
      <hr>
      <h3>Warnings</h3>
      ${warn.length ? `<div class="stack">${warn.map(([id, text]) => {
        const node = data.byId[id];
        return node ? `<a href="${Knowledge.nodeUrl(id)}"><span class="mono muted">failure</span><br>${Knowledge.escapeHtml(text)}</a>` : `<a><span class="mono muted">failure</span><br>${Knowledge.escapeHtml(text)}</a>`;
      }).join('')}</div>` : '<p class="small muted">No strong warning in this toy scenario. Still inspect sources.</p>'}`;

    const rows = [
      ['Debt risk', state.debtRisk, 'sovereign-debt-sustainability', 'IDA/IBRD terms, grant share, DPF credibility'],
      ['Revenue potential', state.revenue, 'ifc-private-sector', 'IFC/MIGA relevance and bankability'],
      ['Public-good externality', state.publicGood, 'fiscal-policy', 'grant/concessionality and public rationale'],
      ['Implementation capacity', state.capacity, 'procurement-fiduciary', 'procurement, safeguards, fiduciary sequencing'],
      ['Climate MRV', state.climateMRV, 'climate-finance', 'climate tag credibility and monitoring']
    ];
    matrixEl.innerHTML = `<table><thead><tr><th>dimension</th><th>value</th><th>node</th><th>what it changes</th></tr></thead><tbody>${rows.map(([name, value, id, note]) => `<tr><td>${Knowledge.escapeHtml(name)}</td><td>${value}</td><td><a href="${Knowledge.nodeUrl(id)}">${Knowledge.escapeHtml(data.byId[id]?.title || id)}</a></td><td>${Knowledge.escapeHtml(note)}</td></tr>`).join('')}</tbody></table>`;
  }

  controlsEl.addEventListener('input', (event) => {
    const input = event.target.closest('[data-control]');
    if (!input) return;
    state[input.dataset.control] = Number(input.value);
    document.querySelector(`[data-value="${input.dataset.control}"]`).textContent = input.value;
    render();
  });

  const linkedSourceIds = ['world-bank-wdi-source', 'world-bank-projects-ops-source', 'wbg-finances-one-source', 'ieg-source', 'miga-source', 'ifc-source'];
  sourcesEl.innerHTML = Knowledge.renderSourceList(linkedSourceIds.map((id) => data.sourcesById[id]).filter(Boolean), data);
  render();
})();
