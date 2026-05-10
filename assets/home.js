(async function () {
  const data = await Knowledge.load();
  const tracksEl = document.querySelector('[data-tracks]');
  const mapEl = document.querySelector('[data-map-lanes]');
  const trailEl = document.querySelector('[data-trail]');
  const statsEl = document.querySelector('[data-stats]');
  const sourceEl = document.querySelector('[data-source-strip]');

  statsEl.innerHTML = `
    <div class="stat"><strong>${data.tracks.length}</strong><span>tracks</span></div>
    <div class="stat"><strong>${data.nodes.length}</strong><span>nodes</span></div>
    <div class="stat"><strong>${data.edges.length}</strong><span>typed edges</span></div>
    <div class="stat"><strong>${data.papers.length}</strong><span>papers / resources</span></div>
    <div class="stat"><strong>${data.sources.length}</strong><span>official sources</span></div>`;

  tracksEl.innerHTML = data.tracks.map((track) => `
    <a class="card interactive track-card ${Knowledge.escapeHtml(track.colorToken || '')}" href="${Knowledge.trackUrl(track.id)}">
      <div class="type"><span class="pill">track</span><span class="pill">${track.entryNodes.length} entries</span></div>
      <h2>${Knowledge.escapeHtml(track.title)}</h2>
      <p class="muted">${Knowledge.escapeHtml(track.subtitle)}</p>
      <p>${Knowledge.escapeHtml(track.description)}</p>
      <div class="link-cloud">${track.entryNodes.slice(0, 5).map((id) => {
        const node = data.byId[id];
        return node ? `<span class="tag">${Knowledge.escapeHtml(node.title)}</span>` : '';
      }).join('')}</div>
    </a>
  `).join('');

  const lanes = [
    { title: '1. problem / diagnosis', ids: ['policy-problem-framing', 'market-failure-diagnosis', 'selection-bias', 'prediction-vs-causation'] },
    { title: '2. data / source layer', ids: ['economic-data-sources', 'wdi-databank', 'world-bank-projects-operations', 'wbg-finances-one', 'imf-data'] },
    { title: '3. instrument / mechanism', ids: ['policy-instrument-taxonomy', 'fiscal-policy', 'industrial-policy', 'mdb-financing-instruments', 'private-capital-mobilization'] },
    { title: '4. identification / evaluation', ids: ['program-evaluation', 'difference-in-differences', 'iv-late', 'double-machine-learning', 'policy-learning'] },
    { title: '5. implementation / risk', ids: ['project-cycle', 'procurement-fiduciary', 'fiduciary-safeguards-esf', 'sovereign-debt-sustainability', 'ieg-evaluation'] },
    { title: '6. failure modes', ids: ['commitment-disbursement-confusion', 'goodhart-law', 'indicator-shopping', 'source-list-without-question', 'topic-dump-without-route'] }
  ];
  mapEl.innerHTML = lanes.map((lane) => `<div class="lane">
    <div class="lane-title">${Knowledge.escapeHtml(lane.title)}</div>
    <div class="lane-items">${lane.ids.map((id) => {
      const node = data.byId[id];
      return node ? `<a href="${Knowledge.nodeUrl(id)}">${Knowledge.escapeHtml(node.title)}</a>` : '';
    }).join('')}</div>
  </div>`).join('');

  sourceEl.innerHTML = data.sources.slice(0, 8).map((source) => `
    <a href="${Knowledge.sourceUrl(source.id)}" class="source-pill">
      <span>${Knowledge.escapeHtml(source.institution)}</span>${Knowledge.escapeHtml(source.title)}
    </a>`).join('');

  trailEl.innerHTML = Knowledge.renderTrail(data);
})();
