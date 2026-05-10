(async function () {
  const data = await Knowledge.load();
  const params = new URLSearchParams(location.search);
  const ids = (params.get('ids') || 'policy-problem-framing,development-finance-data-stack,double-machine-learning').split(',').map((x) => x.trim()).filter(Boolean);
  const nodes = ids.map((id) => data.byId[id]).filter(Boolean);
  const root = document.querySelector('[data-compare-root]');
  root.innerHTML = `<div class="matrix"><table>
    <thead><tr><th>dimension</th>${nodes.map((n) => `<th>${Knowledge.escapeHtml(n.title)}</th>`).join('')}</tr></thead>
    <tbody>
      ${['type','track','question','thesis','formula'].map((field) => `<tr><td class="mono muted">${field}</td>${nodes.map((n) => `<td>${Knowledge.escapeHtml(field === 'track' ? Knowledge.trackTitle(data, n[field]) : (n[field] || '-'))}</td>`).join('')}</tr>`).join('')}
      <tr><td class="mono muted">prerequisites</td>${nodes.map((n) => `<td>${Knowledge.renderLinkCloud(n.prerequisites, data)}</td>`).join('')}</tr>
      <tr><td class="mono muted">assumptions</td>${nodes.map((n) => `<td>${Knowledge.renderLinkCloud(n.assumptions, data)}</td>`).join('')}</tr>
      <tr><td class="mono muted">failure modes</td>${nodes.map((n) => `<td>${Knowledge.renderFailureList(n.failureModes, data)}</td>`).join('')}</tr>
      <tr><td class="mono muted">official sources</td>${nodes.map((n) => `<td>${Knowledge.renderSourceList(Knowledge.sourcesForNode(data, n.id), data)}</td>`).join('')}</tr>
    </tbody>
  </table></div>`;
})();
