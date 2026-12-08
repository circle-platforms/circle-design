/* icons: chart-column table-2 */
/* Demo: renders a session's events the way a server would, stacking dots that would touch (three levels at most). */
CH.init('[data-g-strip]', (box) => {
  const spec = JSON.parse(box.dataset.gStrip);
  const link = box.closest('.g-card') ? 'span' : 'a href="#"';
  const close = link === 'span' ? 'span' : 'a';
  const t = (s) => new Date(`2026-${s}`).getTime();
  const a = t(spec.start);
  const b = t(spec.end);
  const pad = Math.max(60e3, (b - a) * 0.02);
  const lo = a - pad;
  const hi = b + pad;
  const x = (ms) => ((ms - lo) / (hi - lo)) * 100;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const sw = () => {
    const a = CH.uid('ch-view');
    const b = CH.uid('ch-view');
    return `<div class="ch-seg ch-seg--sm ch-figure-switch" role="radiogroup" aria-label="显示方式"><button type="button" role="radio" aria-checked="true" data-value="chart" aria-label="图表" interestfor="${a}">${CH.icon('chart-column', 14)}</button><div popover="hint" id="${a}" class="ch-tooltip">图表</div><button type="button" role="radio" aria-checked="false" data-value="table" aria-label="表格" interestfor="${b}">${CH.icon('table-2', 14)}</button><div popover="hint" id="${b}" class="ch-tooltip">表格</div></div>`;
  };
  const hm = (ms) => { const d = new Date(ms); return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const lanes = spec.lanes.map(([key, name]) => {
    const events = spec.events.filter((e) => e[1] === key).map((e) => ({ at: t(e[0]), what: e[2], failed: e[3] === 'failed', why: e[4] })).sort((p, q) => p.at - q.at);
    const last = [-99, -99, -99];
    const dots = events.map((e) => {
      const px = x(e.at);
      let lv = last.findIndex((p) => px - p >= 1.6);
      if (lv < 0) lv = 2;
      last[lv] = px;
      const tip = `${hm(e.at)}\n${e.what}\n${e.failed ? `失败：${e.why}` : '已完成'}`;
      return `<${link} class="ch-strip-dot" data-vars="--x:${px.toFixed(2)}%;--lv:${lv}"${e.failed ? ' data-state="failed"' : ''} data-tip="${esc(tip)}" aria-label="${esc(tip.replace(/\n/g, '，'))}"></${close}>`;
    }).join('');
    const marks = key === spec.submitLane ? (spec.submits || []).map((s, i) => `<span class="ch-strip-mark" data-vars="--x:${x(t(s)).toFixed(2)}%" data-tip="${esc(`${hm(t(s))}\n提交结果 · 第 ${i + 1} 次`)}"></span>`).join('') : '';
    return events.length || marks ? `<div class="ch-strip-lane"><span class="ch-strip-name">${esc(name)}</span><div class="ch-strip-track">${dots}${marks}</div></div>` : '';
  }).join('');
  const refused = (spec.refused || []).length ? `<div class="ch-strip-lane"><span class="ch-strip-name">被拒绝</span><div class="ch-strip-track">${spec.refused.map(([at, why]) => `<span class="ch-strip-tick" data-vars="--x:${x(t(at)).toFixed(2)}%" data-tip="${esc(`${hm(t(at))} 被拒绝\n${why}`)}"></span>`).join('')}</div></div>` : '';
  const anyFailed = spec.events.some((e) => e[3] === 'failed');
  const legend = `<li class="ch-legend-item" data-s="area">事件</li>${anyFailed ? '<li class="ch-legend-item" data-s="fail">失败的事件</li>' : ''}${spec.submits?.length ? '<li class="ch-legend-item is-diamond">提交结果</li>' : ''}${spec.refused?.length ? '<li class="ch-legend-item is-tick" data-s="fail">被拒绝的调用</li>' : ''}`;
  const laneName = Object.fromEntries(spec.lanes);
  const rows = [
    ...spec.events.map((e) => [t(e[0]), laneName[e[1]] || '', e[2], e[3] === 'failed' ? `失败：${e[4]}` : '已完成']),
    ...(spec.submits || []).map((at, i) => [t(at), laneName[spec.submitLane] || '', `提交结果 · 第 ${i + 1} 次`, '已提交']),
    ...(spec.refused || []).map(([at, why]) => [t(at), '被拒绝的调用', why, '被拒绝']),
  ].sort((p, q) => p[0] - q[0]).map(([at, kind, what, result]) => `<tr><td class="is-nowrap">${hm(at)}</td><td class="is-nowrap">${esc(kind)}</td><td>${esc(what)}</td><td class="is-nowrap">${esc(result)}</td></tr>`).join('');
  const table = `<div class="ch-figure-tableview" data-view="table" hidden><div class="ch-table-wrap ch-table-wrap--fixed"><div class="ch-table-scroll" tabindex="0" role="region" aria-label="${esc(spec.title)}的事件"><table class="ch-table"><caption class="ch-visually-hidden">${esc(spec.title)}的事件</caption><thead><tr><th scope="col">时间</th><th scope="col">类型</th><th scope="col">做了什么</th><th scope="col">结果</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`;
  const withTable = spec.table !== false;
  box.innerHTML = `<figure class="ch-strip"${withTable ? ' data-views' : ''}><figcaption class="ch-strip-head"><span class="ch-strip-title">${esc(spec.title)}</span><span class="ch-strip-note">${esc(spec.note)}</span><ul class="ch-legend ch-legend--end">${legend}</ul>${withTable ? sw() : ''}</figcaption><div class="ch-figure-body"><div class="ch-strip-chart" data-view="chart"><div class="ch-strip-lanes">${lanes}${refused}</div><div class="ch-strip-ends"><span>${hm(a)}</span><span>${hm(b)}</span></div></div>${withTable ? table : ''}</div></figure>`;
  CH.scan(box);
  CH.wireHints?.(box);
});
