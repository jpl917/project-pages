const selector = document.querySelector('#view');
const split = document.querySelector('#split');
const slider = document.querySelector('#wipe');
const mode = document.querySelector('#mode');
// PSNR for views 02, 08 and 19, in that order.
const images = {
  ref: ['map-ref', '校正实拍'],
  map: ['map-4', 'InstantMAP', ['20.04', '26.00', '28.56']],
  mapSmall: ['map-8', 'InstantMAP', ['21.59', '27.74', '29.39']],
  gs: ['4', 'InstantGS', ['19.83', '26.06', '28.60']],
  gsSmall: ['8', 'InstantGS', ['21.32', '27.89', '29.93']]
};
const pairs = {
  photo: [images.ref, images.map],
  methods: [images.gs, images.map],
  map: [images.mapSmall, images.map],
  gs: [images.gsSmall, images.gs]
};
function updateWipe() {
  split.style.setProperty('--pos', slider.value + '%');
}
function updateView() {
  const key = selector.value;
  const index = ['00001', '00007', '00018'].indexOf(key);
  const sizes = mode.value === 'gs' || mode.value === 'map';
  pairs[mode.value].forEach(([prefix, name, scores], side) => {
    const path = 'media/' + prefix + '-' + key + '.png';
    const label = sizes ? ['618 × 411', '1237 × 822'][side] : name;
    const img = split.querySelector(side ? '#fine' : '#coarse');
    img.src = path;
    img.alt = name + ' · ' + selector.selectedOptions[0].textContent;
    split.querySelector(side ? '.right' : '.left').textContent = label;
    const a = document.querySelector(side ? '#a4' : '#a8');
    a.href = path;
    a.textContent = (side ? '右图 ↗　' : '左图 ↗　') + (scores ? scores[index] + ' dB' : name);
  });
}
mode.addEventListener('change', updateView);
selector.addEventListener('change', updateView);
slider.addEventListener('input', updateWipe);
window.addEventListener('pageshow', () => {updateView(); updateWipe()});
