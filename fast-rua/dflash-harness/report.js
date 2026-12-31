'use strict';

const get = id => document.getElementById(id);
const accepted = get('accepted');
const target = ['robot', '.', 'goto', '(', 'cube', '.', 'center', ')'];
const alternate = ['print', '(', 'look', '.', 'box', ')', 'size'];

function showDraft() {
  const n = Number(accepted.value);
  get('number').textContent = n + ' / 7';
  const pieces = Array.from(get('tokens').children);
  pieces.forEach((item, i) => {
    item.textContent = i === n ? alternate[i] : target[i];
    item.className = i < n ? '' : i === n ? 'bad' : 'off';
    const state = i < n ? '接受' : i === n ? '拒绝' : '丢弃';
    item.title = '位置 ' + (i + 1) + '，' + state;
  });
  get('prefix').textContent = target.slice(0, n + 1).join('');
  const result = n === 0 ? '首个候选就被拒绝。' : '前 ' + n + ' 个位置通过。';
  get('reason').textContent = n === 7
    ? '7 个位置全部通过，主模型还能给出下一个 token。这里刚好补齐了右括号。'
    : result + '主模型把第 ' + (n + 1) + ' 个位置的 ' + alternate[n] + ' 修正为 ' +
      target[n] + '。' + (n < 6 ? '后续 ' + (6 - n) + ' 个草稿位置随之丢弃。' : '本轮的草稿已用完。');
}
accepted.addEventListener('input', showDraft);
showDraft();

const entries = [
  [get('snippet').textContent, get('feedback').textContent, get('decision').textContent],
  ['above = (cube.center[0], cube.center[1], cube.top + 0.10)\ncheck = robot.goto(above, pitch=90, dry_run=True)\nprint(check)',
   '示例目标在方块顶部上方 10 厘米。预检返回可达，机械臂仍在原位。',
   '可达只说明存在可用的目标姿态。还要检查路径上的障碍物和夹爪朝向。'],
  ['move = robot.goto(above, pitch=90, grip="open")\nprint(move)\nrobot.look("wrist")',
   '本例中，夹爪已到达预抓取位置，没有受阻。腕部视图随这轮代码的运行结果返回。',
   '检查方块是否仍在两指之间。若有偏移，先重新测量。确认对准后，再规划下探到抓取高度。'],
  ['# 假设上一轮已完成下探并确认位姿\ngrip = robot.gripper("close")\nprint(grip.holding, grip.width_m)\nrobot.look("wrist")',
   'holding=True，指间距离为 0.04 米。夹爪在完全闭合前碰到了物体。',
   '结合腕部画面确认夹住的是目标，再检查抬起时是否滑落。接触信号本身无法证明任务已经成功。']
];
const choices = Array.from(document.querySelectorAll('.choices button'));
let current = 0;
function showStep(index) {
  current = index;
  choices.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  get('branch').hidden = index !== 3;
  const missed = index === 3 && get('miss').checked;
  const [code, feedback, decision] = entries[index];
  get('snippet').textContent = code;
  get('feedback').textContent = missed ? 'holding=False，指间距离接近零。夹爪完全合拢，未检测到夹持。' : feedback;
  get('decision').textContent = missed ? '暂停搬运。重新观察方块，检查横向偏差与下探高度，再决定从哪里接近。' : decision;
}
choices.forEach((button, i) => button.addEventListener('click', () => showStep(i)));
get('miss').addEventListener('change', () => showStep(current));

const links = Array.from(document.querySelectorAll('nav a'));
function updateSection() {
  const sections = links.map(link => document.querySelector(link.hash));
  const position = sections.filter(el => el.getBoundingClientRect().top <= 100).length;
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const index = atEnd ? links.length - 1 : Math.max(0, position - 1);
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateSection, {passive: true});
updateSection();

const trials = document.querySelectorAll('.trials tbody button');
const camera = get('camera');
const frame = get('frame');
function renderTrial() {
  const active = document.querySelector('.trials [aria-pressed="true"]');
  const label = frame.selectedOptions[0].text;
  get('trial-name').textContent = active.dataset.task + ' · ' + active.textContent;
  get('frame-label').textContent = label;
  document.querySelectorAll('.trial-pair img').forEach((img, i) => {
    const step = i ? frame.value : '0';
    const src = 'libero/' + active.dataset.task + '-' + step + '-' + camera.value + '.jpg';
    img.alt = [active.textContent, camera.selectedOptions[0].text, i ? label : '初始画面'].join(' · ');
    img.src = src;
    img.parentElement.href = src;
  });
}
function chooseTrial(button) {
  trials.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  const steps = button.dataset.steps.split(',');
  frame.replaceChildren(...steps.map((step, i) => {
    const last = i === steps.length - 1;
    return new Option('第 ' + step + ' 步' + (last ? ' · 终局' : ''), step, last, last);
  }));
  renderTrial();
}
trials.forEach(button => button.addEventListener('click', () => chooseTrial(button)));
camera.addEventListener('change', renderTrial);
frame.addEventListener('change', renderTrial);
chooseTrial(trials[0]);
