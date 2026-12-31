(() => {
  const gallery = document.getElementById('coc-examples');
  const options = gallery.querySelector('.co-options');
  const buttons = [...options.querySelectorAll('button')];
  const items = [...gallery.querySelectorAll('.co-item')];
  const x = i => 32 + 19.5 * i;

  function prepare(item) {
    const plot = item.querySelector('.co-plot');
    const speeds = plot.dataset.speeds.split(',').map(Number);
    const input = plot.querySelector('input');
    const top = Math.ceil(Math.max(...speeds) / 4) * 4;
    const y = v => 134 - 116 * v / top;
    const svg = plot.querySelector('svg');
    let graph = '';
    for (let i = 0; i <= 4; i++) {
      const v = top * i / 4;
      graph += '<path stroke="#ccdad2" d="M32 ' + y(v) + 'H344"/>';
      graph += '<text x="24" y="' + (y(v)+4) + '" text-anchor="end" font-size="13" fill="#48655e">' + v + '</text>';
    }
    graph += '<path d="M110 8V142" stroke="#bd511b" stroke-width="2" stroke-dasharray="4 3"/>';
    graph += '<polyline fill="none" stroke="#08705d" stroke-width="3" points="' +
      speeds.map((v,i) => x(i) + ',' + y(v)).join(' ') + '"/>';
    graph += speeds.map((v,i) => '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3" fill="#08705d"/>').join('');
    svg.innerHTML = graph + '<circle r="6" stroke="#fff" stroke-width="2" fill="#bd511b"/>';
    function refresh() {
      const i = Number(input.value);
      const value = (i>4 ? '+' : '') + (i-4)/2 + ' s · ' + speeds[i].toFixed(2) + ' km/h';
      plot.querySelector('output').value = value;
      input.setAttribute('aria-valuetext', value);
      svg.lastElementChild.setAttribute('cx', x(i));
      svg.lastElementChild.setAttribute('cy', y(speeds[i]));
    }
    input.addEventListener('input', refresh);
    plot.querySelector('button').onclick = () => { input.value = 4; refresh(); };
    input.value = 4;
    refresh();
  }

  function show(index) {
    buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
    items.forEach((item,i) => { item.hidden = i !== index; });
  }
  items.forEach(prepare);
  buttons.forEach((b,i) => b.onclick = () => show(i));
  show(0);
  options.hidden = false;
  gallery.classList.add('interactive');
})();
