(async function () {
  const data = await Knowledge.load();
  const params = new URLSearchParams(location.search);
  let selectedId = params.get('id') || '';
  const search = document.querySelector('[data-source-search]');
  const track = document.querySelector('[data-source-track]');
  const type = document.querySelector('[data-source-type]');
  const list = document.querySelector('[data-source-list]');
  const detail = document.querySelector('[data-source-detail]');

  track.innerHTML = '<option value="">all tracks</option>' + data.tracks.map((t) => `<option value="${t.id}">${Knowledge.escapeHtml(t.title)}</option>`).join('');
  const types = [...new Set(data.sources.map((s) => s.type))].sort();
  type.innerHTML = '<option value="">all source types</option>' + types.map((x) => `<option value="${x}">${Knowledge.escapeHtml(x)}</option>`).join('');
  track.value = params.get('track') || '';
  type.value = params.get('type') || '';
  search.value = params.get('q') || '';

  function sourceMatches(source) {
    const term = search.value.trim().toLowerCase();
    const nodes = (source.linkedNodes || []).map((id) => data.byId[id]?.title || id).join(' ');
    const hay = [source.title, source.institution, source.type, source.track, source.coverage, source.useFor, source.caution, nodes].join(' ').toLowerCase();
    return (!track.value || source.track === track.value)
      && (!type.value || source.type === type.value)
      && (!term || hay.includes(term));
  }

  function updateUrl() {
    const next = new URLSearchParams();
    if (track.value) next.set('track', track.value);
    if (type.value) next.set('type', type.value);
    if (search.value.trim()) next.set('q', search.value.trim());
    if (selectedId) next.set('id', selectedId);
    history.replaceState(null, '', `${location.pathname}${next.toString() ? `?${next}` : ''}`);
  }

  function renderDetail(source) {
    if (!source) {
      detail.innerHTML = '<h3>Source detail</h3><p class="muted">소스를 선택해라.</p>';
      return;
    }
    detail.innerHTML = `<h3>${Knowledge.escapeHtml(source.title)}</h3>
      <div class="kv"><span class="muted">institution</span><span>${Knowledge.escapeHtml(source.institution)}</span></div>
      <div class="kv"><span class="muted">type</span><span>${Knowledge.escapeHtml(source.type)}</span></div>
      <div class="kv"><span class="muted">tier</span><span>${Knowledge.escapeHtml(source.tier)}</span></div>
      <hr>
      <p class="small"><strong>Coverage.</strong> ${Knowledge.escapeHtml(source.coverage)}</p>
      <p class="small"><strong>Use.</strong> ${Knowledge.escapeHtml(source.useFor)}</p>
      <p class="small warning-text"><strong>Caution.</strong> ${Knowledge.escapeHtml(source.caution)}</p>
      <hr>
      <h4>Linked nodes</h4>
      ${Knowledge.renderLinkCloud(source.linkedNodes, data)}
      <hr>
      <a class="button primary" href="${Knowledge.escapeHtml(source.url)}" target="_blank" rel="noopener">open source</a>`;
  }

  function render() {
    updateUrl();
    const sources = data.sources.filter(sourceMatches);
    list.innerHTML = `<div class="grid two">${sources.map((source) => `<article class="card interactive source-card" data-source-id="${Knowledge.escapeHtml(source.id)}">
      <div class="type"><span class="pill">${Knowledge.escapeHtml(source.institution)}</span><span class="pill">${Knowledge.escapeHtml(source.type)}</span></div>
      <h3>${Knowledge.escapeHtml(source.title)}</h3>
      <p class="small muted">${Knowledge.escapeHtml(source.coverage)}</p>
      <p class="small"><strong>Use:</strong> ${Knowledge.escapeHtml(source.useFor)}</p>
      <p class="small warning-text"><strong>Caution:</strong> ${Knowledge.escapeHtml(source.caution)}</p>
      <div class="link-cloud"><a class="button ghost" href="${Knowledge.escapeHtml(source.url)}" target="_blank" rel="noopener">open</a></div>
    </article>`).join('')}</div>`;
    renderDetail(sources[0]);
  }

  [search, track, type].forEach((el) => el.addEventListener('input', () => { selectedId = ''; render(); }));
  list.addEventListener('click', (event) => {
    const card = event.target.closest('[data-source-id]');
    if (!card || event.target.closest('a')) return;
    selectedId = card.dataset.sourceId;
    renderDetail(data.sourcesById[selectedId]);
    updateUrl();
  });

  render();
  if (selectedId && data.sourcesById[selectedId]) renderDetail(data.sourcesById[selectedId]);
})();
