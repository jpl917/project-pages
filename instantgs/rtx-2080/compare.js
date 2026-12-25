const selector = document.querySelector('#view');
const split = document.querySelector('#split');
const slider = document.querySelector('#wipe');
const scores = {'00007':['27.89','26.06'], '00001':['21.32','19.83'], '00018':['29.93','28.60']};
function updateWipe() {
  split.style.setProperty('--pos', slider.value + '%');
}
function updateView() {
  const key = selector.value;
  const low = 'media/8-' + key + '.png', high = 'media/4-' + key + '.png';
  document.querySelector('#coarse').src = low;
  document.querySelector('#fine').src = high;
  const a = document.querySelector('#a8'), b = document.querySelector('#a4');
  a.href = low;
  b.href = high;
  a.textContent = '左图 ↗　' + scores[key][0] + ' dB';
  b.textContent = '右图 ↗　' + scores[key][1] + ' dB';
}
selector.addEventListener('change', updateView);
slider.addEventListener('input', updateWipe);
window.addEventListener('pageshow', () => {updateView(); updateWipe()});
