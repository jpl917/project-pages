'use strict';

async function initReplay() {
  const el = id => document.getElementById('moka-' + id);
  const video = el('video');
  const response = await fetch('moka/trace.json');
  if (!response.ok) throw new Error('Trace unavailable');
  const {turns, steps, taskCard} = await response.json();
  const calls = turns.flatMap((turn, i) => turn.calls.map(call => ({...call, turn: i})));
  const fps = 20;
  let selectedTurn = -1;
  let selectedCall = -1;

  function add(parent, tag, text) {
    const child = document.createElement(tag);
    if (text !== undefined) child.textContent = text;
    parent.append(child);
    return child;
  }

  function jump(frame) {
    video.pause();
    video.currentTime = (frame + 0.5) / fps;
    sync(frame);
  }

  function button(parent, text, frame) {
    const b = add(parent, 'button', text);
    b.type = 'button';
    b.addEventListener('click', () => jump(frame));
    return b;
  }

  function pictures(parent, numbers) {
    const group = add(parent, 'div');
    group.className = 'moka-pictures';
    for (const n of numbers) {
      const label = n < 3 ? (n === 1 ? '初始外部视角' : '初始腕部视角') : '观察图 ' + n;
      const link = add(group, 'a');
      const img = add(link, 'img');
      img.loading = 'lazy';
      img.alt = label;
      link.href = img.src = n < 3
        ? 'libero/libero_10_t8-0-' + (n === 1 ? 'agentview' : 'wrist') + '.jpg'
        : 'moka/look-' + n + '.jpg';
      link.append(label + ' · 查看原图');
    }
  }

  function feedback(parent, turn) {
    add(parent, 'pre', turn.feedback).className = 'reply';
    pictures(parent, turn.calls.map(c => c.picture).filter(Boolean));
  }

  function context() {
    const parent = el('context');
    parent.replaceChildren();
    if (!parent.parentElement.open) return;
    add(parent, 'pre', taskCard).className = 'reply';
    pictures(parent, [1, 2]);
    for (let i = 0; i < selectedTurn; i++) {
      const item = add(parent, 'details');
      add(item, 'summary', '第 ' + (i + 1) + ' 轮 · ' + turns[i].title);
      add(item, 'pre', turns[i].code);
      feedback(item, turns[i]);
    }
  }

  function showTurn(i) {
    selectedTurn = i;
    const t = turns[i];
    [...el('rounds').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    el('title').textContent = '第 ' + (i + 1) + ' 轮 · ' + t.title;
    el('usage').textContent = '推理 ' + t.modelSeconds.toFixed(1) + ' 秒 · 输入 ' +
      t.promptTokens + ' / 输出 ' + t.outputTokens + ' tokens';
    el('note').textContent = t.note;
    el('list').replaceChildren();
    el('code').replaceChildren();
    el('feedback').replaceChildren();
    el('sam').replaceChildren();
    const executed = new Set(t.calls.map(c => c.line));
    t.code.split('\n').forEach((line, index) => {
      const row = add(el('code'), 'span', line || ' ');
      if ((line.includes('robot.') && !executed.has(index + 1)) ||
          (i === turns.length - 1 && index > 0)) row.className = 'skipped';
    });
    let count = 0;
    for (const c of t.calls) {
      const b = button(el('list'), c.number + ' ' + c.name, c.frame);
      b.title = '第 ' + c.line + ' 行 · 控制步 ' + c.start + ' → ' + c.end;
      if (c.sam3) {
        count += c.sam3.length;
        add(el('sam'), 'b', '调用 ' + c.number + ' · robot.' + c.name);
        add(el('sam'), 'pre', JSON.stringify(c.sam3, null, 2)).className = 'reply';
      }
    }
    el('sam-title').textContent = '本轮 SAM3 请求（' + count + ' 次）';
    if (!count) add(el('sam'), 'p', '本轮没有请求 SAM3。');
    feedback(el('feedback'), t);
    context();
    for (const id of ['feedback', 'context', 'sam']) el(id).scrollTop = 0;
  }

  function sync(frame) {
    const cur = calls.findLast(c => c.frame <= frame);
    if (!cur) return;
    if (cur.turn !== selectedTurn) showTurn(cur.turn);
    if (selectedCall !== cur.number) {
      selectedCall = cur.number;
      [...el('list').children].forEach((b, j) => {
        b.setAttribute('aria-pressed', turns[cur.turn].calls[j].number === cur.number);
      });
      [...el('code').children].forEach((line, j) => line.classList.toggle('executing', j + 1 === cur.line));
      el('call').textContent = '调用 ' + cur.number + ' / ' + calls.length +
        ' · ' + cur.name + ' · ' + cur.seconds.toFixed(3) + ' 秒';
      el('prev').disabled = cur.number === 1;
      el('next').disabled = cur.number === calls.length;
    }
    const n = steps.findLastIndex(s => s[0] <= frame);
    const [, x, y, z, gap] = steps[n];
    el('step').value = n;
    el('position').value = n + ' / ' + (steps.length - 1);
    el('state').textContent = '末端 XYZ (' + [x, y, z].join(', ') + ') mm · 指间距 ' + gap + ' mm';
  }

  turns.forEach((t, i) => {
    const b = button(el('rounds'), '第 ' + (i + 1) + ' 轮', t.calls[0].frame);
    b.title = t.title;
    add(b, 'span', t.calls[0].start + ' → ' + t.calls.at(-1).end);
  });
  el('step').addEventListener('input', e => jump(steps[e.target.value][0]));
  el('prev').addEventListener('click', () => jump(calls[selectedCall - 2].frame));
  el('next').addEventListener('click', () => jump(calls[selectedCall].frame));
  el('context').parentElement.addEventListener('toggle', context);
  const update = () => sync(Math.floor(video.currentTime * fps));
  video.addEventListener('timeupdate', update);
  video.addEventListener('seeked', update);
  if (video.requestVideoFrameCallback) {
    function tick(_, metadata) {
      sync(Math.round(metadata.mediaTime * fps));
      video.requestVideoFrameCallback(tick);
    }
    video.requestVideoFrameCallback(tick);
  }
  update();
  el('controls').hidden = false;
  el('loading').hidden = true;
}

initReplay().catch(() => {
  document.getElementById('moka-loading').textContent = '调用数据未能加载，可直接播放视频或下载下方数据。';
});
