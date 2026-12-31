(() => {
  const gallery = document.getElementById('examples');
  const scenes = gallery.querySelector('.qa-scenes');
  const toolbar = gallery.querySelector('.qa-toolbar');
  const samples = [...gallery.querySelectorAll('.qa-sample')];
  const tabs = [...scenes.querySelectorAll('button')];
  const languages = [...toolbar.querySelectorAll('button')];

  function select(index) {
    samples.forEach((sample, i) => { sample.hidden = i !== index; });
    tabs.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    gallery.querySelector('#qa-position').textContent =
      '片段 ' + (index + 1) + ' / ' + samples.length + '  ·  4 组问答';
  }

  tabs.forEach((button, i) => button.addEventListener('click', () => select(i)));
  languages.forEach(button => button.addEventListener('click', () => {
    gallery.dataset.language = button.dataset.lang;
    languages.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));
  select(0);
  gallery.classList.add('interactive');
  scenes.hidden = toolbar.hidden = false;
})();
