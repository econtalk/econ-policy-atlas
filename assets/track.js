(async function () {
  const data = await Knowledge.load();
  const params = new URLSearchParams(location.search);
  const id = params.get('id') || 'development-finance';
  const track = data.tracksById[id] || data.tracks[0];
  const root = document.querySelector('[data-track-root]');
  const nodes = data.nodes.filter((node) => node.track === track.id);
  const typeCounts = Object.entries(nodes.reduce((acc, node) => {
    acc[node.type] = (acc[node.type] || 0) + 1;
    return acc;
  }, {})).sort((a, b) => b[1] - a[1]);
  const sources = data.sources.filter((source) => source.track === track.id || (source.linkedNodes || []).some((nodeId) => data.byId[nodeId]?.track === track.id));
  const papers = Knowledge.papersForTrack(data, track.id).slice(0, 12);

  document.title = `${track.title} - economic policy autodidact`;

  function routeSection() {
    return (track.route || []).map((lane, idx) => `<div class="lane route-lane">
      <div class="lane-title">${idx + 1}. ${Knowledge.escapeHtml(lane.label)}</div>
      <div class="lane-items">${(lane.ids || []).map((nodeId) => {
        const node = data.byId[nodeId];
        return node ? `<a href="${Knowledge.nodeUrl(node.id)}">${Knowledge.escapeHtml(node.title)}</a>` : '';
      }).join('')}</div>
    </div>`).join('');
  }

  function timelineSection() {
    return `<div class="timeline">${(track.timeline || []).map((item) => `<article class="timeline-item">
      <div class="timeline-year">${Knowledge.escapeHtml(item.year)}</div>
      <h4>${Knowledge.escapeHtml(item.label)}</h4>
      <p class="small muted">${Knowledge.escapeHtml(item.note)}</p>
    </article>`).join('')}</div>`;
  }

  function nodeMatrix() {
    const rows = nodes.map((node) => {
      const out = Knowledge.outgoingEdges(data, node.id).filter((edge) => data.byId[edge.target]?.track === track.id || edge.relation !== 'contains');
      const sourceCount = Knowledge.sourcesForNode(data, node.id).length;
      return `<tr>
        <td><a href="${Knowledge.nodeUrl(node.id)}">${Knowledge.escapeHtml(node.title)}</a><br><span class="mono muted">${Knowledge.escapeHtml(node.id)}</span></td>
        <td>${Knowledge.renderTag(node.type)}</td>
        <td>${Knowledge.escapeHtml(node.question || '-')}</td>
        <td>${sourceCount}</td>
        <td>${out.length}</td>
      </tr>`;
    }).join('');
    return `<div class="matrix"><table><thead><tr><th>node</th><th>type</th><th>question</th><th>sources</th><th>edges</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  root.innerHTML = `
    <section class="hero">
      <div>
        <div class="eyebrow">track / ${Knowledge.escapeHtml(track.id)}</div>
        <h1>${Knowledge.escapeHtml(track.title)}</h1>
        <p class="lede">${Knowledge.escapeHtml(track.description)}</p>
      </div>
      <aside class="meta-panel">
        <h3>${Knowledge.escapeHtml(track.subtitle)}</h3>
        <div class="stats">
          <div class="stat"><strong>${nodes.length}</strong><span>nodes</span></div>
          <div class="stat"><strong>${sources.length}</strong><span>sources</span></div>
          <div class="stat"><strong>${papers.length}</strong><span>references</span></div>
        </div>
        <div class="link-cloud"><a class="button primary" href="${Knowledge.atlasUrl({ track: track.id })}">filter atlas</a><a class="button ghost" href="${Knowledge.compareUrl(track.entryNodes.slice(0,3))}">compare entries</a></div>
      </aside>
    </section>

    <section class="section grid side">
      <main>
        <section class="card">
          <h2>Recommended route</h2>
          <p class="muted">링크를 무작정 늘리지 않는다. 이 트랙의 공식 진입 순서다.</p>
          <div class="map-lanes">${routeSection()}</div>
        </section>

        <section class="section card">
          <h2>Timeline / reading sequence</h2>
          ${timelineSection()}
        </section>

        <section class="section card">
          <h2>Track matrix</h2>
          <p class="muted">원본 ASD cohort 페이지의 cohort × evidence matrix를 track node matrix로 변환한 뷰다.</p>
          ${nodeMatrix()}
        </section>
      </main>
      <aside class="sidebar">
        <section class="card">
          <h3>Type distribution</h3>
          <div class="stack">${typeCounts.map(([type, n]) => `<a href="${Knowledge.atlasUrl({ track: track.id, type })}"><span class="mono muted">${Knowledge.escapeHtml(type)}</span><br>${n} nodes</a>`).join('')}</div>
        </section>
        <section class="card section">
          <h3>Entry nodes</h3>
          ${Knowledge.renderLinkCloud(track.entryNodes, data)}
        </section>
      </aside>
    </section>

    <section class="section card">
      <h2>Official and institutional sources</h2>
      ${Knowledge.renderSourceList(sources, data)}
    </section>

    <section class="section card">
      <h2>Representative papers / resources</h2>
      ${Knowledge.renderPaperList(papers.map((paper) => paper.id), data)}
    </section>`;
})();
