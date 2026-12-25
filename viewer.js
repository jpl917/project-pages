'use strict';
const tasks = [
  {
    "key": "grasp",
    "scene": "RoboCasa365",
    "name": "双指抓取",
    "frame": 57,
    "cameras": [
      "左侧",
      "右侧",
      "腕部"
    ],
    "w": 256,
    "h": 256,
    "ms": {
      "stock": 36.446662,
      "t3": 4259.338566,
      "ascend": 31.666754
    }
  },
  {
    "key": "doors",
    "scene": "RoboCasa365",
    "name": "开双柜门",
    "frame": 380,
    "cameras": [
      "左侧",
      "右侧",
      "腕部"
    ],
    "w": 256,
    "h": 256,
    "ms": {
      "stock": 35.833199,
      "t3": 3877.903473,
      "ascend": 31.517474
    }
  },
  {
    "key": "libero",
    "scene": "LIBERO-Spatial",
    "name": "黑碗放盘",
    "frame": 72,
    "cameras": [
      "主视",
      "侧视",
      "腕部"
    ],
    "w": 128,
    "h": 128,
    "ms": {
      "stock": 20.212776,
      "t3": 1228.617569,
      "ascend": 15.761119
    }
  },
  {
    "key": "robotwin",
    "scene": "RoboTwin 2.0",
    "name": "方块排序 · 重建",
    "frame": 420,
    "cameras": [
      "头部",
      "左腕",
      "右腕"
    ],
    "w": 320,
    "h": 240,
    "ms": {
      "stock": 29.698876,
      "t3": 2346.383133,
      "ascend": 29.854771
    }
  }
];
const picker = document.getElementById('task');
const buttons = document.querySelectorAll('[data-mode]');
const photos = document.querySelectorAll('figure');
let mode = 'ascend';
function update() {
  const data = tasks.find(t => t.key === picker.value);
  const ms = data.ms[mode];
  const name = mode === 'stock' ? 'T2' : mode === 't3' ? 'T3' : 'ascend_render';
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  document.getElementById('shots').style.setProperty('--aspect', data.w + ' / ' + data.h);
  photos.forEach((fig, i) => {
    const img = fig.querySelector('img');
    img.src = 'steward/pr-111/images/' + [data.key,mode,data.frame].join('-') + '.png';
    img.alt = data.name + ' · ' + name + ' · ' + data.cameras[i];
    fig.querySelector('b').textContent = data.cameras[i];
  });
  document.getElementById('frame').textContent = '第 ' + data.frame + ' 帧 · 每路 ' + data.w + ' × ' + data.h;
  document.getElementById('ms').textContent = ms.toFixed(2);
  document.getElementById('fps').textContent = (1000 / ms).toFixed(ms > 1000 ? 4 : 2);
  const notes = ['数据为任务均值，包含渲染、同步与回读，不含物理仿真。'];
  if (mode === 't3') notes.push('T3 逐相机执行，深度归约使用 NPU 适配。');
  if (data.key === 'robotwin') notes.push('计入 320×320 回读及中心裁切。');
  if (data.key === 'libero') notes.push('侧视为补充相机。');
  if (data.key === 'robotwin' && mode === 't3') notes.push('阴影图边长为 256。')
  document.getElementById('scope').textContent = notes.join('');
}
picker.addEventListener('change', update);
buttons.forEach(b => b.addEventListener('click', () => {
  mode = b.dataset.mode;
  update();
}));
update();
