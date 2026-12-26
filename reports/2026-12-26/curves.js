(() => {
  const groups = JSON.parse(document.querySelector('#series').textContent);
  const styles = {
    '原数据续训':     {ink: '#68778b', dash: '3 4', shape: 'M-3 -3H3V3H-3Z'},
    '补充教师示范':   {ink: '#3167c4', dash: '10 4', shape: 'M0 -4L4 3H-4Z'},
    '独立动作输出层': {ink: '#c45c10', dash: '7 3 2 3', shape: 'M0 -4L4 0L0 4L-4 0Z'},
    '腿部动作加权':   {ink: '#9758b5', dash: '1 4', shape: 'M-3.4 -3.4L3.4 3.4M-3.4 3.4L3.4 -3.4'},
    'DAgger':        {ink: '#007d72', dash: 'none'}
  };
  const steps = ['0', '3k', '6k', '9k', '12k', '15k'];
  const buttons = document.querySelectorAll('#curves button');

  function stroke(name) {
    const {ink, dash} = styles[name];
    return `fill="none" stroke="${ink}" stroke-width="${name === 'DAgger' ? 3.2 : 1.9}" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round"`;
  }

  function marker(name, x, y, selected, title = '') {
    const {ink, shape} = styles[name];
    const mark = shape
      ? `<path d="${shape}" fill="white" stroke="${ink}" stroke-width="1.8"/>`
      : `<circle r="${selected ? 5.5 : 3.8}" fill="${selected ? 'white' : ink}" stroke="${ink}" stroke-width="${selected ? 3 : 0}"/>`;
    return `<g transform="translate(${x} ${y})">${title ? '<title>' + title + '</title>' : ''}${mark}</g>`;
  }

  document.querySelector('#curves .legend').innerHTML = Object.keys(groups.RJ.methods).map(name =>
    `<span><svg viewBox="0 0 42 16" aria-hidden="true"><path d="M2 8H40" ${stroke(name)}/>${marker(name,21,8,false)}</svg>${name}</span>`).join('');

  function figure(group, label, series, metric, small) {
    const pick = groups[group].pick / 3000;
    const width = small ? 264 : 490;
    const height = small ? 169 : 250;
    const left = small ? 42 : 45;
    const top = small ? 16 : 19;
    const bottom = height - 27;
    const x = i => left + (width - left - 18) * i / 5;
    const max = metric ? 1000 : 100;
    const y = v => bottom - v / max * (bottom - top);
    const value = v => metric ? String(Math.round(v * 10) / 10) : v + '%';
    const unit = metric ? '平均回报' : '成功率';
    const ticks = small ? [0, .5, 1] : [0, .25, .5, .75, 1];
    const grid = ticks.map(t => `
      <line x1="${left}" x2="${x(5)}" y1="${y(t * max)}" y2="${y(t * max)}" stroke="#ddd"/>
      <text x="${left - 7}" y="${y(t * max) + 4}" text-anchor="end">${value(t * max)}</text>`).join('');
    const axis = steps.map((label, i) => `<text x="${x(i)}" y="${height - 6}" text-anchor="middle">${label}</text>`).join('');
    const plots = Object.entries(series).map(([name, points]) => {
      const line = points.map((p, i) => `${x(i)},${y(p[metric])}`).join(' ');
      const dots = points.map((p, i) => marker(name, x(i), y(p[metric]), i === pick,
        `${name} · ${i * 3000} 次更新 · ${value(p[metric])}`)).join('');
      return `<polyline points="${line}" ${stroke(name)}/>${dots}`;
    }).join('');
    const desc = Object.entries(series).map(([name, points]) =>
      name + ' ' + points.map(p => value(p[metric])).join('、')).join('。');
    const caption = small ? group : `四项平均${unit} · 选点 ${steps[pick]}`;
    return `<figure><figcaption>${label}<span>${caption}</span></figcaption>
      <svg viewBox="0 0 ${width} ${height}" font-size="${small ? 14 : 15}" role="img" aria-label="${label} 验证${unit}">
        <desc>每隔 3000 次更新，从起点到 15000 次。${desc}</desc>
        ${grid}${axis}
        <line x1="${x(pick)}" x2="${x(pick)}" y1="${top}" y2="${bottom}" stroke="#888" stroke-dasharray="5 4" stroke-width="1.5"/>
        ${plots}
      </svg></figure>`;
  }

  function draw(metric) {
    buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', i === metric));
    document.querySelector('#groups').innerHTML = Object.entries(groups).map(([key, g]) =>
      figure(key, key + ' 组', g.methods, metric, false)).join('');
    document.querySelector('#individual').innerHTML = Object.entries(groups).flatMap(([key, g]) =>
      Object.entries(g.tasks).map(([task, points]) => figure(key, task, {DAgger: points}, metric, true))).join('');
  }
  buttons.forEach((btn, i) => btn.addEventListener('click', () => draw(i)));
  draw(0);
})();
