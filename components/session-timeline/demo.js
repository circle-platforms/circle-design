/* icons: chart-column table-2 */
/* Demo: renders the markup a server would send, from a list of sessions. Times are local. */
CH.init('[data-g-swim]', (box) => {
  const spec = JSON.parse(box.dataset.gSwim);
  const link = box.closest('.g-card') ? 'span' : 'a href="#"';
  const close = link === 'span' ? 'span' : 'a';
  const t = (s) => new Date(`2026-${s}`).getTime();
  const T0 = t(spec.from);
  const T1 = t(spec.to);
  const pct = (ms) => `${(((ms - T0) / (T1 - T0)) * 100).toFixed(2)}%`;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const sw = () => {
    const a = CH.uid('ch-view');
    const b = CH.uid('ch-view');
    return `<div class="ch-seg ch-seg--sm ch-figure-switch" role="radiogroup" aria-label="显示方式"><button type="button" role="radio" aria-checked="true" data-value="chart" aria-label="图表" interestfor="${a}">${CH.icon('chart-column', 14)}</button><div popover="hint" id="${a}" class="ch-tooltip">图表</div><button type="button" role="radio" aria-checked="false" data-value="table" aria-label="表格" interestfor="${b}">${CH.icon('table-2', 14)}</button><div popover="hint" id="${b}" class="ch-tooltip">表格</div></div>`;
  };
  const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const hm = (ms) => { const d = new Date(ms); return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const RESULT = { done: '已完成', failed: '失败', waiting: '等待回应中', running: '正在进行' };
  const days = [];
  for (let d = T0; d < T1; d += 864e5) days.push(d);
  const layer = `<div class="ch-swim-layer" aria-hidden="true">${days.map((d, i) => { const dt = new Date(d); return `<span class="ch-swim-day${i ? '' : ' is-first'}" data-vars="--x:${pct(d)}"><span>${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}<span class="ch-swim-weekday"> ${WEEK[dt.getDay()]}</span></span></span>`; }).join('')}<span class="ch-swim-now" data-vars="--x:${pct(t(spec.now))}"><span>现在</span></span></div>`;
  const members = [...new Set(spec.sessions.map((s) => s.who))];
  const lanes = members.map((who) => `<li class="ch-swim-lane"><span class="ch-swim-who">${esc(who)}</span><div class="ch-swim-track">${spec.sessions.filter((s) => s.who === who).map((s) => {
    const a = t(s.start);
    const b = s.state === 'running' ? t(spec.now) : t(s.end);
    const tip = [s.title, `${who} · ${s.client}`, `${hm(a)} – ${s.state === 'running' ? '现在' : hm(b).slice(6)} · ${CH.fmt.dur(b - a)}`, `${s.events} 个事件${s.refused?.length ? ` · ${s.refused.length} 次被拒绝` : ''} · ${RESULT[s.state]}`].join('\n');
    const bar = `<${link} class="ch-swim-bar" data-state="${s.state}" data-vars="--x:${pct(a)};--w:${pct(T0 + (b - a))}" data-tip="${esc(tip)}" aria-label="${esc(tip.replace(/\n/g, '，'))}"></${close}>`;
    const ticks = (s.refused || []).map(([at, why]) => `<span class="ch-swim-tick" data-vars="--x:${pct(t(at))}" data-tip="${esc(`${hm(t(at))} 被拒绝\n${why}`)}"></span>`).join('');
    return bar + ticks;
  }).join('')}</div></li>`).join('');
  const rows = spec.sessions.map((s) => {
    const a = t(s.start);
    const b = s.state === 'running' ? t(spec.now) : t(s.end);
    return `<tr><td class="is-nowrap">${esc(s.title)}</td><td>${esc(s.who)}</td><td>${esc(s.client)}</td><td class="is-nowrap">${hm(a)}</td><td class="is-nowrap">${CH.fmt.dur(b - a)}</td><td class="is-num">${s.events}</td><td class="is-num">${s.refused?.length || 0}</td><td>${RESULT[s.state]}</td></tr>`;
  }).join('');
  const has = (st) => spec.sessions.some((s) => s.state === st);
  const legend = [['done', '已完成', 'other'], ['failed', '失败', 'fail'], ['waiting', '等待回应中', 'warn'], ['running', '正在进行', 'info']].filter(([st]) => has(st)).map(([, name, s]) => `<li class="ch-legend-item" data-s="${s}">${name}</li>`).join('') + (spec.sessions.some((s) => s.refused?.length) ? '<li class="ch-legend-item is-tick" data-s="fail">被拒绝的调用</li>' : '');
  const withTable = spec.table !== false;
  const table = `<div class="ch-figure-tableview" data-view="table" hidden><div class="ch-table-wrap ch-table-wrap--fixed"><div class="ch-table-scroll" tabindex="0" role="region" aria-label="${esc(spec.title)}的数据"><table class="ch-table"><caption class="ch-visually-hidden">${esc(spec.title)}</caption><thead><tr><th scope="col">会话</th><th scope="col">成员</th><th scope="col">客户端</th><th scope="col">开始</th><th scope="col">用时</th><th scope="col" class="is-num">事件</th><th scope="col" class="is-num">被拒绝</th><th scope="col">结果</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`;
  box.innerHTML = `<figure class="ch-swim"${withTable ? ' data-views' : ''}><figcaption class="ch-swim-head"><span class="ch-swim-title">${esc(spec.title)}</span><span class="ch-swim-note">${esc(spec.note)}</span><ul class="ch-legend ch-legend--end">${legend}</ul>${withTable ? sw() : ''}</figcaption><div class="ch-figure-body"><div class="ch-swim-chart" data-view="chart">${layer}<ol class="ch-swim-lanes">${lanes}</ol></div>${withTable ? table : ''}</div></figure>`;
  CH.scan(box);
  CH.wireHints?.(box);
});
