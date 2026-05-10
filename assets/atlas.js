(async function () {
  const data = await Knowledge.load();
  const q = document.querySelector('[data-search]');
  const track = document.querySelector('[data-track]');
  const type = document.querySelector('[data-type]');
  const list = document.querySelector('[data-node-list]');
  const detail = document.querySelector('[data-detail]');
  const matrix = document.querySelector('[data-matrix]');
  const trail = document.querySelector('[data-trail]');
  const count = document.querySelector('[data-count]');
  const params = new URLSearchParams(location.search);

  track.innerHTML = '<option value="">all tracks</option>' + data.tracks.map((t) => `<option value="${t.id}">${Knowledge.escapeHtml(t.title)}</option>`).join('');
  const types = [...new Set(data.nodes.map((n) => n.type))].sort();
  type.innerHTML = '<option value="">all types</option>' + types.map((x) => `<option value="${x}">${Knowledge.escapeHtml(x)}</option>`).join('');
  track.value = params.get('track') || '';
  type.value = params.get('type') || '';
  q.value = params.get('q') || '';

  function filterNodes() {
    const term = q.value.trim().toLowerCase();
    return data.nodes.filter((node) => {
      const papers = (node.papers || []).map((id) => data.papersById[id]?.title || '').join(' ');
      const sources = Knowledge.sourcesForNode(data, node.id).map((s) => `${s.title} ${s.institution}`).join(' ');
      const hay = [node.id, node.title, node.summary, node.thesis, node.question, node.type, node.track, papers, sources].join(' ').toLowerCase();
      return (!track.value || node.track === track.value)
        && (!type.value || node.type === type.value)
        && (!term || hay.includes(term));
    });
  }

  function updateUrl() {
    const next = new URLSearchParams();
    if (track.value) next.set('track', track.value);
    if (type.value) next.set('type', type.value);
    if (q.value.trim()) next.set('q', q.value.trim());
    history.replaceState(null, '', `${location.pathname}${next.toString() ? `?${next}` : ''}`);
  }

  function renderMatrix(nodes) {
    const rows = nodes.slice(0, 22).map((node) => {
      const out = Knowledge.outgoingEdges(data, node.id);
      const inc = Knowledge.incomingEdges(data, node.id);
      const requires = out.filter((e) => e.relation === 'requires').map((e) => data.byId[e.target]?.title || e.target).join(', ');
      const feeds = out.filter((e) => ['feeds', 'extends_to', 'implements', 'enables', 'contains', 'measures', 'uses'].includes(e.relation)).map((e) => data.byId[e.target]?.title || e.target).join(', ');
      const sources = Knowledge.sourcesForNode(data, node.id).map((s) => s.title).join(', ');
      return `<tr>
        <td><a href="${Knowledge.nodeUrl(node.id)}">${Knowledge.escapeHtml(node.title)}</a><br><span class="muted mono">${Knowledge.escapeHtml(node.type)}</span></td>
        <td>${Knowledge.escapeHtml(requires || '-')}</td>
        <td>${Knowledge.escapeHtml(feeds || '-')}</td>
        <td>${Knowledge.escapeHtml(sources || '-')}</td>
        <td>${inc.length}</td>
        <td>${out.length}</td>
      </tr>`;
    }).join('');
    matrix.innerHTML = `<table><thead><tr><th>node</th><th>requires</th><th>feeds / contains</th><th>official sources</th><th>in</th><th>out</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  function render() {
    updateUrl();
    const nodes = filterNodes();
    count.textContent = `${nodes.length} nodes`;
    list.innerHTML = nodes.map((node) => Knowledge.renderNodeCard(node)).join('');
    renderMatrix(nodes);
    if (nodes[0]) detail.innerHTML = Knowledge.renderDetail(nodes[0], data);
    trail.innerHTML = Knowledge.renderTrail(data);
  }

  [q, track, type].forEach((el) => el.addEventListener('input', render));
  list.addEventListener('click', (event) => {
    const card = event.target.closest('[data-node-id]');
    if (!card) return;
    if (event.target.closest('a')) return;
    const node = data.byId[card.dataset.nodeId];
    detail.innerHTML = Knowledge.renderDetail(node, data);
    document.querySelectorAll('.node-card').forEach((x) => x.classList.remove('active'));
    card.classList.add('active');
  });
  document.querySelector('[data-clear-trail]').addEventListener('click', () => {
    Knowledge.clearTrail();
    trail.innerHTML = Knowledge.renderTrail(data);
  });
  render();
})();
