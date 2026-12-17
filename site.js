(() => {
  const data = JSON.parse(document.getElementById('report-data').textContent);
  const backbone = document.getElementById('backbone');
  const checkpoint = document.getElementById('checkpoint');
  const metric = document.getElementById('metric');
  const search = document.getElementById('search');
  const body = document.getElementById('task-rows');
  const headings = document.getElementById('task-head');
  const names = {original:'WIMLE', nj:'NJ', rj:'RJ', oj:'OJ', adaptive:'Adaptive'};
  const format = value => metric.value === 'success_rate'
    ? `${(value * 100).toFixed(0)}%`
    : value.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
  const eligible = (mode, row) => ['original','nj'].includes(mode) || row.native_steps > 200000;
  const videoLink = task => backbone.value === 'drq'
    ? `drq.html#video-${task}`
    : `wimle/#${task === 'highbar_hard' ? 'h1strong' : 'h1hand'}-${task}-v0`;

  function render() {
    const selected = data.results[backbone.value];
    const modes = backbone.value === 'drq' ? ['nj','rj','oj','adaptive'] : ['original','nj','rj','oj','adaptive'];
    const query = search.value.trim().toLowerCase();
    const tasks = data.tasks.filter(task => `${task.id} ${task.name}`.toLowerCase().includes(query));
    headings.innerHTML = `<tr><th scope="col">任务</th><th scope="col">英文</th>${modes.map(m => `<th scope="col">${names[m]}</th>`).join('')}<th scope="col">领先方法</th></tr>`;
    body.innerHTML = tasks.map(task => {
      const rows = Object.fromEntries(modes.map(m => [m, selected[task.id][m][checkpoint.value]]));
      const valid = modes.filter(m => eligible(m, rows[m]));
      const maximum = Math.max(...valid.map(m => rows[m][metric.value]));
      const leaders = valid.filter(m => Math.abs(rows[m][metric.value] - maximum) < 1e-8);
      const cells = modes.map(m => {
        const warmup = !eligible(m, rows[m]);
        const best = task.id !== 'kitchen' && !warmup && leaders.includes(m);
        const title = `${Math.round(rows[m].native_steps).toLocaleString()} 原生环境步${warmup ? '；NJ 预热保存点' : ''}`;
        return `<td class="${warmup ? 'warmup' : best ? 'best' : ''}" title="${title}">${format(rows[m][metric.value])}${warmup ? ' †' : ''}</td>`;
      });
      return `<tr><td><a href="${videoLink(task.id)}">${task.name}</a></td><td>${task.id}</td>${cells.join('')}<td class="leader">${task.id === 'kitchen' ? '单列' : leaders.map(m => names[m]).join(' / ')}</td></tr>`;
    }).join('') || `<tr class="empty"><td colspan="${modes.length+3}">没有匹配任务</td></tr>`;
    document.getElementById('table-count').textContent = `${tasks.length} / 31 个环境`;
    document.getElementById('table-label').textContent = `${backbone.value === 'drq' ? 'DR.Q · 四方法' : 'WIMLE · 五方法'} / ${checkpoint.options[checkpoint.selectedIndex].text} / ${metric.options[metric.selectedIndex].text}`;
    document.getElementById('detail-link').href = backbone.value === 'drq' ? 'drq.html' : 'wimle/';
    document.getElementById('csv-link').href = `data/${backbone.value}_all_results.csv`;
  }
  [backbone,checkpoint,metric].forEach(element => element.addEventListener('change', render));
  search.addEventListener('input', render);
  render();
})();
