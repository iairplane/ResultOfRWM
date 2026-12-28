const charts = document.querySelector('#charts');
const button = document.querySelector('#showAll');
const labels = [...charts.querySelectorAll('.legend span')];
button.hidden = false;
button.addEventListener('click', () => {
  const all = charts.classList.toggle('all');
  button.setAttribute('aria-pressed', String(all));
  button.textContent = all ? '只看 DAgger 和 MoE' : '对比全部五种方案';
  charts.querySelectorAll('.tooltip').forEach(tip => tip.hidden = true);
});

for (const figure of charts.querySelectorAll('figure')) {
  const svg = figure.querySelector('svg');
  const marker = figure.querySelector('.pointer');
  const tip = figure.querySelector('.tooltip');
  const points = JSON.parse(figure.dataset.v);
  const [left, right] = figure.dataset.span.split(' ').map(Number);
  const show = event => {
    const rect = svg.getBoundingClientRect();
    const x = (event.clientX - rect.left) * svg.viewBox.baseVal.width / rect.width;
    const index = Math.max(0, Math.min(5, Math.round((x - left) * 5 / (right - left))));
    marker.setAttribute('transform', 'translate(' + (left + index * (right - left) / 5) + ')');
    marker.style.visibility = 'visible';
    tip.innerHTML = '<b>' + (index === 0 ? '共同起点' : index * 3000 + ' 次更新') + '</b>';
    for (const label of labels) {
      if (!label.offsetWidth) continue;
      const method = label.dataset.method;
      tip.innerHTML += '<div class="' + method + '"><span><i></i>' + label.textContent +
        '</span><b>' + points[method][index] + '%</b></div>';
    }
    tip.hidden = false;
    tip.style.left = index >= 3 ? '0' : 'auto';
    tip.style.right = index >= 3 ? 'auto' : '0';
  };
  const hide = () => {
    tip.hidden = true;
    marker.style.visibility = 'hidden';
  };
  svg.addEventListener('pointermove', show);
  svg.addEventListener('pointerdown', show);
  svg.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') hide();
  });
  document.addEventListener('pointerdown', event => {
    if (!svg.contains(event.target)) hide();
  });
}
