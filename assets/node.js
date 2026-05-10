(async function () {
  const data = await Knowledge.load();
  const params = new URLSearchParams(location.search);
  const id = params.get('id') || 'policy-problem-framing';
  const node = data.byId[id];
  const root = document.querySelector('[data-node-root]');
  const compare = document.querySelector('[data-compare-link]');

  if (!node) {
    root.innerHTML = `<section class="section card"><h1>Unknown node</h1><p class="muted">id=${Knowledge.escapeHtml(id)} 는 nodes.json에 없다.</p><a class="button primary" href="${Knowledge.atlasUrl()}">Back to atlas</a></section>`;
    return;
  }

  Knowledge.addToTrail(node.id);
  document.title = `${node.title} - economic policy autodidact`;

  const outgoing = Knowledge.outgoingEdges(data, node.id);
  const incoming = Knowledge.incomingEdges(data, node.id);
  const sources = Knowledge.sourcesForNode(data, node.id);
  const sections = (node.sections || []).map((section) => `<article class="card compact">
    <h3>${Knowledge.escapeHtml(section.heading)}</h3>
    <p>${Knowledge.escapeHtml(section.body)}</p>
  </article>`).join('');

  const edgeRows = [...outgoing.map((edge) => ({ ...edge, dir: 'out' })), ...incoming.map((edge) => ({ source: edge.source, target: edge.target, relation: edge.relation, why: edge.why, dir: 'in' }))]
    .map((edge) => {
      const otherId = edge.dir === 'out' ? edge.target : edge.source;
      const other = data.byId[otherId];
      return `<tr><td>${edge.dir}</td><td>${Knowledge.escapeHtml(edge.relation)}</td><td><a href="${Knowledge.nodeUrl(otherId)}">${Knowledge.escapeHtml(other?.title || otherId)}</a></td><td>${Knowledge.escapeHtml(edge.why)}</td></tr>`;
    }).join('');

  const compareIds = [node.id, ...(node.children || []), ...(node.prerequisites || [])].slice(0, 4);

  root.innerHTML = `
    <header class="node-header">
      <div>
        <div class="eyebrow">${Knowledge.escapeHtml(Knowledge.trackTitle(data, node.track))} / ${Knowledge.escapeHtml(node.type)}</div>
        <h1 class="node-title">${Knowledge.escapeHtml(node.title)}</h1>
        <p class="lede">${Knowledge.escapeHtml(node.summary)}</p>
      </div>
      <aside class="meta-panel">
        <div class="kv"><span class="muted">status</span><span>${Knowledge.escapeHtml(node.status || 'seed')}</span></div>
        <div class="kv"><span class="muted">incoming</span><span>${incoming.length}</span></div>
        <div class="kv"><span class="muted">outgoing</span><span>${outgoing.length}</span></div>
        <div class="kv"><span class="muted">sources</span><span>${sources.length}</span></div>
        <div class="kv"><span class="muted">stable id</span><span class="mono">${Knowledge.escapeHtml(node.id)}</span></div>
        <hr>
        <div class="link-cloud"><a class="button primary" href="${Knowledge.trackUrl(node.track)}">track</a><a class="button ghost" href="${Knowledge.atlasUrl({ track: node.track })}">atlas filter</a></div>
      </aside>
    </header>

    <main class="node-body">
      <div class="grid">
        <section class="card">
          <div class="callout"><strong>Thesis.</strong> ${Knowledge.escapeHtml(node.thesis || '정의 필요')}</div>
          <hr>
          <h3>Question</h3>
          <p>${Knowledge.escapeHtml(node.question || '정의 필요')}</p>
          ${node.formula ? `<h3>Formula / rule</h3><div class="formula">${Knowledge.escapeHtml(node.formula)}</div>` : ''}
        </section>

        <section class="section">
          <div class="section-header"><div><h2>Page modules</h2><p class="muted">각 노드는 같은 계약을 따른다. 그래서 링크가 많아져도 구조가 무너지지 않는다.</p></div></div>
          <div class="grid two">${sections || '<article class="card compact"><h3>정의 필요</h3><p>sections 배열을 채워라.</p></article>'}</div>
        </section>

        <section class="card">
          <h2>Route links</h2>
          <h4>Children</h4>
          ${Knowledge.renderLinkCloud(node.children, data)}
          <hr>
          <h4>Prerequisites</h4>
          ${Knowledge.renderLinkCloud(node.prerequisites, data)}
          <hr>
          <h4>Assumptions</h4>
          ${Knowledge.renderLinkCloud(node.assumptions, data)}
        </section>

        <section class="card">
          <h2>Failure modes</h2>
          ${Knowledge.renderFailureList(node.failureModes, data)}
        </section>

        <section class="card">
          <h2>Graph edges</h2>
          <div class="matrix"><table><thead><tr><th>dir</th><th>relation</th><th>node</th><th>why</th></tr></thead><tbody>${edgeRows || '<tr><td colspan="4">No edges yet.</td></tr>'}</tbody></table></div>
        </section>

        <section class="card">
          <h2>Official / institutional sources</h2>
          ${Knowledge.renderSourceList(sources, data)}
        </section>

        <section class="card">
          <h2>Representative papers / resources</h2>
          ${Knowledge.renderPaperList(node.papers, data)}
        </section>
      </div>

      <aside class="sidebar">
        <section class="card detail-box">
          <h3>Knowledge stack</h3>
          <p class="small muted">클릭한 노드가 누적된다. 링크를 타며 공부할 때 방향감각을 잃지 않게 하는 장치다.</p>
          <div data-trail></div>
          <hr>
          <a class="button primary" href="${Knowledge.compareUrl(compareIds)}">compare related</a>
          <button data-clear-trail>clear</button>
        </section>
      </aside>
    </main>`;

  compare.href = Knowledge.compareUrl(compareIds);
  const trailTarget = root.querySelector('[data-trail]');
  trailTarget.innerHTML = Knowledge.renderTrail(data);
  root.querySelector('[data-clear-trail]').addEventListener('click', () => {
    Knowledge.clearTrail();
    trailTarget.innerHTML = Knowledge.renderTrail(data);
  });
})();
