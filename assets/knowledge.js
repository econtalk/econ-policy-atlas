const Knowledge = (() => {
  const cache = {};

  function basePath() {
    return window.SITE_BASE || './';
  }

  async function fetchJson(path, fallback = null) {
    if (!cache[path]) {
      cache[path] = fetch(`${basePath()}data/${path}`).then((res) => {
        if (!res.ok) {
          if (fallback !== null) return fallback;
          throw new Error(`Failed to fetch ${path}`);
        }
        return res.json();
      }).catch((err) => {
        if (fallback !== null) return fallback;
        throw err;
      });
    }
    return cache[path];
  }

  async function load() {
    const [nodes, edges, papers, tracks, sources] = await Promise.all([
      fetchJson('nodes.json'),
      fetchJson('edges.json'),
      fetchJson('papers.json'),
      fetchJson('tracks.json'),
      fetchJson('sources.json', [])
    ]);
    const byId = Object.fromEntries(nodes.map((node) => [node.id, node]));
    const papersById = Object.fromEntries(papers.map((paper) => [paper.id, paper]));
    const tracksById = Object.fromEntries(tracks.map((track) => [track.id, track]));
    const sourcesById = Object.fromEntries(sources.map((source) => [source.id, source]));
    return { nodes, edges, papers, tracks, sources, byId, papersById, tracksById, sourcesById };
  }

  function nodeUrl(id) {
    return `${basePath()}node/?id=${encodeURIComponent(id)}`;
  }

  function trackUrl(id) {
    return `${basePath()}track/?id=${encodeURIComponent(id)}`;
  }

  function sourceUrl(id) {
    return `${basePath()}sources/${id ? `?id=${encodeURIComponent(id)}` : ''}`;
  }

  function workbenchUrl(id = '') {
    return `${basePath()}workbench/${id ? `?id=${encodeURIComponent(id)}` : ''}`;
  }

  function atlasUrl(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return `${basePath()}atlas/${qs ? `?${qs}` : ''}`;
  }

  function compareUrl(ids = []) {
    const qs = ids.length ? `?ids=${ids.map(encodeURIComponent).join(',')}` : '';
    return `${basePath()}compare/${qs}`;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function tagClass(type) {
    if (type === 'failure-mode') return 'danger';
    if (type === 'assumption') return 'assumption';
    if (['method', 'estimator', 'technique', 'framework'].includes(type)) return 'method';
    if (['data-source', 'data-layer', 'metric-system', 'institution'].includes(type)) return 'source';
    return 'concept';
  }

  function renderTag(type) {
    return `<span class="tag ${tagClass(type)}">${escapeHtml(type)}</span>`;
  }

  function trackTitle(data, id) {
    return data.tracksById?.[id]?.title || id;
  }

  function addToTrail(id) {
    if (!id) return;
    const key = 'cea.knowledgeTrail';
    const trail = JSON.parse(localStorage.getItem(key) || '[]').filter((x) => x !== id);
    trail.unshift(id);
    localStorage.setItem(key, JSON.stringify(trail.slice(0, 12)));
  }

  function clearTrail() {
    localStorage.removeItem('cea.knowledgeTrail');
  }

  function getTrail() {
    return JSON.parse(localStorage.getItem('cea.knowledgeTrail') || '[]');
  }

  function renderTrail(data, limit = 8) {
    const ids = getTrail().slice(0, limit);
    if (!ids.length) return '<p class="small muted">아직 누적된 학습 경로가 없다. 노드를 열면 여기에 쌓인다.</p>';
    return `<div class="stack">${ids.map((id) => {
      const node = data.byId[id];
      if (!node) return '';
      return `<a href="${nodeUrl(node.id)}"><span class="mono muted">${escapeHtml(node.type)} · ${escapeHtml(trackTitle(data, node.track))}</span><br>${escapeHtml(node.title)}</a>`;
    }).join('')}</div>`;
  }

  function outgoingEdges(data, id) {
    return data.edges.filter((edge) => edge.source === id);
  }

  function incomingEdges(data, id) {
    return data.edges.filter((edge) => edge.target === id);
  }

  function relatedNodeIds(node) {
    const fields = ['children', 'prerequisites', 'assumptions'];
    return [...new Set(fields.flatMap((field) => node[field] || []))];
  }

  function sourcesForNode(data, id) {
    return (data.sources || []).filter((source) => (source.linkedNodes || []).includes(id));
  }

  function papersForTrack(data, trackId) {
    const nodePaperIds = new Set(data.nodes.filter((n) => n.track === trackId).flatMap((n) => n.papers || []));
    return data.papers.filter((paper) => paper.track === trackId || nodePaperIds.has(paper.id));
  }

  function renderNodeCard(node, options = {}) {
    const active = options.active ? ' active' : '';
    return `<article class="card compact interactive node-card${active}" data-node-id="${escapeHtml(node.id)}">
      <div class="type"><span class="pill">${escapeHtml(node.track)}</span>${renderTag(node.type)}</div>
      <h3>${escapeHtml(node.title)}</h3>
      <p class="small muted">${escapeHtml(node.summary)}</p>
      <p class="small"><strong>질문:</strong> ${escapeHtml(node.question || '정의 필요')}</p>
      <div class="link-cloud">
        <a class="button ghost" href="${nodeUrl(node.id)}">deep link</a>
      </div>
    </article>`;
  }

  function renderLinkCloud(ids, data) {
    const existing = (ids || []).map((id) => data.byId[id]).filter(Boolean);
    if (!existing.length) return '<p class="small muted">아직 연결 노드가 없다.</p>';
    return `<div class="link-cloud">${existing.map((node) => `<a class="button ghost" href="${nodeUrl(node.id)}">${escapeHtml(node.title)}</a>`).join('')}</div>`;
  }

  function renderFailureList(ids, data) {
    if (!ids || !ids.length) return '<p class="small muted">아직 실패모드가 정의되지 않았다.</p>';
    return `<div class="link-cloud">${ids.map((id) => {
      const node = data.byId[id];
      if (node) return `<a class="tag danger" href="${nodeUrl(node.id)}">${escapeHtml(node.title)}</a>`;
      return `<span class="tag danger">${escapeHtml(id)}</span>`;
    }).join('')}</div>`;
  }

  function renderPaperList(ids, data) {
    const list = (ids || []).map((id) => data.papersById[id]).filter(Boolean);
    if (!list.length) return '<p class="small muted">아직 대표 문헌이 연결되지 않았다.</p>';
    return `<div class="grid two">${list.map((paper) => `<article class="card compact">
      <div class="type"><span class="pill">${paper.year}</span><span class="pill">${escapeHtml(paper.venue)}</span></div>
      <h4>${escapeHtml(paper.title)}</h4>
      <p class="small muted">${escapeHtml(paper.authors)}</p>
      <p class="small">${escapeHtml(paper.why_it_matters || paper.summary || '')}</p>
      <a class="button ghost" href="${escapeHtml(paper.url)}" target="_blank" rel="noopener">open reference</a>
    </article>`).join('')}</div>`;
  }

  function renderSourceList(sources, data) {
    const list = (sources || []).filter(Boolean);
    if (!list.length) return '<p class="small muted">연결된 공식 데이터 소스가 아직 없다.</p>';
    return `<div class="grid two">${list.map((source) => `<article class="card compact source-card">
      <div class="type"><span class="pill">${escapeHtml(source.institution)}</span><span class="pill">${escapeHtml(source.tier)}</span></div>
      <h4>${escapeHtml(source.title)}</h4>
      <p class="small muted">${escapeHtml(source.coverage)}</p>
      <p class="small"><strong>Use:</strong> ${escapeHtml(source.useFor)}</p>
      <p class="small warning-text"><strong>Caution:</strong> ${escapeHtml(source.caution)}</p>
      <div class="link-cloud"><a class="button ghost" href="${escapeHtml(source.url)}" target="_blank" rel="noopener">open source</a><a class="button ghost" href="${sourceUrl(source.id)}">source card</a></div>
    </article>`).join('')}</div>`;
  }

  function renderDetail(node, data) {
    if (!node) return '<p class="muted">노드를 선택해라.</p>';
    const out = outgoingEdges(data, node.id);
    const inc = incomingEdges(data, node.id);
    const sources = sourcesForNode(data, node.id);
    return `<div>
      <div class="type"><span class="pill">${escapeHtml(trackTitle(data, node.track))}</span>${renderTag(node.type)}</div>
      <h3>${escapeHtml(node.title)}</h3>
      <p class="small muted">${escapeHtml(node.summary)}</p>
      <div class="callout"><strong>Thesis.</strong> ${escapeHtml(node.thesis || '정의 필요')}</div>
      <hr>
      <div class="kv"><span class="muted">question</span><span>${escapeHtml(node.question || '정의 필요')}</span></div>
      <div class="kv"><span class="muted">status</span><span>${escapeHtml(node.status || 'seed')}</span></div>
      <div class="kv"><span class="muted">sources</span><span>${sources.length}</span></div>
      <div class="kv"><span class="muted">outgoing</span><span>${out.length}</span></div>
      <div class="kv"><span class="muted">incoming</span><span>${inc.length}</span></div>
      <hr>
      <h4>관련 노드</h4>
      ${renderLinkCloud(relatedNodeIds(node), data)}
      <hr>
      <a class="button primary" href="${nodeUrl(node.id)}">이 노드로 이동</a>
    </div>`;
  }

  return {
    load, nodeUrl, trackUrl, sourceUrl, workbenchUrl, atlasUrl, compareUrl, escapeHtml,
    renderTag, renderNodeCard, renderLinkCloud, renderFailureList, renderPaperList,
    renderSourceList, renderDetail, addToTrail, getTrail, clearTrail, renderTrail,
    outgoingEdges, incomingEdges, relatedNodeIds, sourcesForNode, papersForTrack, trackTitle
  };
})();
