'use strict';
(() => {
  const frames = [0,21,51,81,90,111,141,171,201,231,240,261,291,321,351,381,390,411,420,441,450,471];
  const el = id => document.getElementById('rt-' + id);
  const range = el('range');
  const menu = el('base');
  const cameras = [...document.querySelectorAll('[data-camera]')];
  let camera = 'head';
  function show() {
    const index = Number(range.value);
    const n = frames[index];
    const col = cameras.findIndex(b => b.dataset.camera === camera);
    cameras.forEach((b,i) => b.setAttribute('aria-pressed', String(i === col)));
    const desc = cameras[col].textContent + ' · 第 ' + n + ' 帧';
    el('view').querySelector('.rt-stage').style.setProperty('--shift', (-100 * col / 3) + '%');
    const base = menu.selectedOptions[0].textContent;
    el('caption').textContent = base;
    el('before').textContent = menu.value === 'matte' ? '0cde95b' : '58b3e75';
    for (const [slot, file, label] of [
      ['reference', camera + '-' + n + '.jpg', 'RoboTwin 原图'],
      ['middle', menu.value + '-' + n + '.png', base],
      ['latest', 'soft-' + n + '.png', '哑光软阴影']
    ]) {
      const img = el(slot);
      const src = 'robotwin/' + file;
      if (img.getAttribute('src') !== src) img.src = src;
      img.alt = label + '，' + desc;
    }
    el('status').textContent = desc;
    range.setAttribute('aria-valuetext', '第 ' + n + ' 帧');
    el('prev').disabled = index === 0;
    el('next').disabled = index === frames.length - 1;
    document.querySelectorAll('[data-jump]').forEach(b => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.jump) === n && b.dataset.lens === camera));
    });
  }
  range.max = frames.length - 1;
  range.addEventListener('input', show);
  menu.addEventListener('change', show);
  el('prev').onclick = () => { range.stepDown(); show(); };
  el('next').onclick = () => { range.stepUp(); show(); };
  cameras.forEach(b => b.onclick = () => { camera = b.dataset.camera; show(); });
  document.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => {
    range.value = frames.indexOf(Number(b.dataset.jump));
    camera = b.dataset.lens;
    show();
  });
  show();
})();
