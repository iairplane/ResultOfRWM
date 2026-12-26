(() => {
  const groups = JSON.parse(document.querySelector('#series').textContent);
  const methods = Object.keys(groups.RJ.methods);
  const colors = ['#69768a', '#3667b4', '#bd6616', '#9d68ac', '#00766c'];
  const steps = ['0', '3k', '6k', '9k', '12k', '15k'];
  const buttons = document.querySelectorAll('#curves button');
  const legend = document.querySelector('#curves .legend');
  legend.innerHTML = methods.map((key, i) =>
    `<span><b style="--paint:${colors[i]}"></b>${key}</span>`).join('');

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
      <line x1="${left}" x2="${x(5)}" y1="${y(t * max)}" y2="${y(t * max)}" stroke="#dfe6e9"/>
      <text x="${left - 7}" y="${y(t * max) + 4}" text-anchor="end">${value(t * max)}</text>`).join('');
    const axis = steps.map((label, i) => `<text x="${x(i)}" y="${height - 6}" text-anchor="middle">${label}</text>`).join('');
    const plots = Object.entries(series).map(([name, points]) => {
      const main = name === 'DAgger';
      const color = colors[methods.indexOf(name)];
      const line = points.map((p, i) => `${x(i)},${y(p[metric])}`).join(' ');
      const dots = points.map((p, i) => `
        <circle cx="${x(i)}" cy="${y(p[metric])}" r="${main && i === pick ? 5.5 : main ? 3.8 : 3}" fill="${main && i === pick ? 'white' : color}" stroke="${color}" stroke-width="${main && i === pick ? 3 : 0}">
          <title>${name} · ${i * 3000} 次更新 · ${value(p[metric])}</title>
        </circle>`).join('');
      return `<polyline points="${line}" fill="none" stroke="${color}" stroke-width="${main ? 3.4 : 2}" stroke-linejoin="round"/>${dots}`;
    }).join('');
    const desc = Object.entries(series).map(([name, points]) =>
      name + ' ' + points.map(p => value(p[metric])).join('、')).join('。');
    const caption = small ? group : `四项平均${unit} · 选点 ${steps[pick]}`;
    return `<figure><figcaption>${label}<span>${caption}</span></figcaption>
      <svg viewBox="0 0 ${width} ${height}" font-size="${small ? 14 : 15}" role="img" aria-label="${label} 验证${unit}">
        <desc>每隔 3000 次更新，从起点到 15000 次。${desc}</desc>
        ${grid}${axis}
        <line x1="${x(pick)}" x2="${x(pick)}" y1="${top}" y2="${bottom}" stroke="#567882" stroke-dasharray="5 4" stroke-width="1.5"/>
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
