const el = (id) => document.getElementById(id);
const shell = el('library'),
  stage = el('stageHost'),
  sheet = el('sheet');
const helpText = {
  overview: '拖动环视，滚轮或双指缩放，双击靠近。',
  follow: '随机跟随一个角色，按 F 换人，也可以直接点名。',
  drone: matchMedia('(pointer:coarse)').matches
    ? '左侧移动，右侧升降，拖动画面转向。'
    : 'WASD 飞行，E 上升，Q 下降，按住 Shift 加速。',
};
const icons = {
  open: 'M5 19 19 5M6 5H19V18',
  bolt: 'M14 2 4 14H11L10 22 20 9H13Z',
  people:
    'M17 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4a4 4 0 0 1 0 7M18.5 14.5A5 5 0 0 1 22 19v2',
  cube: 'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  web: 'M3 4H21V20H3ZM3 9H21M6 6.5h.1M9 6.5h.1M12 12v5m-2-2 2 2 2-2',
};
const icon = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[k] + '"/></svg>';
const toggleButtons = [...document.querySelectorAll('[data-view]')];
const grid = el('grid');
const views = [],
  actionLinks = [];
let frame = null,
  mode = 'overview',
  selected = 0,
  generation = 0,
  opener = null;
let timer = 0;
function say(msg) {
  clearTimeout(timer);
  el('status').textContent = msg;
  el('status').hidden = false;
  timer = setTimeout(() => {
    el('status').hidden = true;
  }, 4350);
}
function selectMode(value) {
  if (!Object.hasOwn(helpText, value)) return;
  mode = value;
  document.body.dataset.mode = mode;
  el('hint').textContent = helpText[value];
  for (const b of toggleButtons) b.setAttribute('aria-pressed', String(b.dataset.view === mode));
  for (const [i, a] of views.entries()) {
    a.href = route(i);
    actionLinks[i].href = '#' + worlds[i].id + '/' + mode + '/action';
  }
}
function route(i) {
  return '#' + worlds[i].id + (mode === 'overview' ? '' : '/' + mode);
}
function pageBytes(item) {
  return Uint8Array.from(atob(item.page), (ch) => ch.charCodeAt(0));
}
function pageText(item) {
  return new TextDecoder().decode(pageBytes(item));
}
function saveBlob(blob, file) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.download = file;
  a.href = url;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 45000);
}
// Keep the gallery standalone. Capture the authored mesh pose on the CPU.
// Only the embedded scene source is used. Route and form input never run as code.
function modelSource(item) {
  const page = pageText(item),
    start = page.indexOf('const META='),
    end = page.indexOf('// WebGL 2. Geometry', start);
  if (start < 0 || end < start) throw Error('找不到模型数据');
  return assembler.prefix + page.slice(start, end) + '\nconst make=' + assembler.build + ';';
}
let working = false;
const libraryTitle = document.title;
async function saveModel(item, b, preset = null) {
  if (working) {
    say('正在生成模型，请稍候。');
    return;
  }
  working = true;
  const initial = b.innerHTML;
  b.disabled = true;
  b.textContent = '生成中…';
  let worker, url;
  try {
    const build =
      modelSource(item) +
      ';self.onmessage=e=>{const p=e.data;const result=make(p.t,p.shot,null,false,p.preview);self.postMessage(result.binary);};';
    const file = new Blob(["'use strict';\n", build], { type: 'text/javascript' });
    url = URL.createObjectURL(file);
    const data = await new Promise((resolve, reject) => {
      worker = new Worker(url);
      worker.onmessage = (e) => resolve(e.data);
      worker.onerror = (e) => reject(Error(e.message || '此浏览器无法启动离线任务'));
      worker.onmessageerror = () => reject(Error('模型读取失败'));
      worker.postMessage({ t: preset?.t ?? item.time, shot: preset?.shot ?? -1, preview: preset });
    });
    if (!(data instanceof Blob) || data.size < 512) throw Error('模型没有生成');
    saveBlob(data, (preset?.file || item.name) + '.glb');
    say(item.cn + ' · GLB 已生成，' + (data.size / 1000000).toFixed(1) + ' MB');
  } catch (err) {
    say('导出失败。请进入场景，按 B 导出整景。' + err.message);
  } finally {
    worker?.terminate();
    if (url) URL.revokeObjectURL(url);
    b.disabled = false;
    b.innerHTML = initial;
    working = false;
  }
}
for (let [index, item] of worlds.entries()) {
  const card = document.createElement('article');
  const unit = { rally: ' 名车手', rift: ' 位战士', citadel: ' 位市民' }[item.id] || ' 个角色';
  card.style.setProperty('--colour', '#' + item.color);
  card.innerHTML =
    '<a class="visit" href="' +
    route(index) +
    '" aria-label="进入' +
    item.cn +
    '">' +
    '<span class="art"><img width="1280" height="720" alt=""><img class="second" width="1088" height="612" alt="">' +
    '<span class="badge"><b></b>0' +
    item.num +
    '</span><span class="open">' +
    icon('open') +
    '</span></span>' +
    '<span class="cardInfo"><span class="title"><strong>' +
    item.cn +
    '</strong><span class="count">' +
    icon('people') +
    item.roles +
    unit +
    '</span></span>' +
    '<span class="english" lang="en">' +
    item.en +
    '</span></span></a>' +
    '<div class="bottom"><div class="actions"><button class="tool model">' +
    icon('cube') +
    '整景 GLB</button>' +
    '<button class="tool web">' +
    icon('web') +
    '独立网页</button></div><a class="tool trigger" href="#">' +
    icon('bolt') +
    item.action +
    '</a></div>';
  const a = card.querySelector('a');
  a.title = item.description;
  a.addEventListener('click', () => {
    opener = a;
  });
  card.querySelectorAll('img').forEach((node, j) => {
    node.src = item.art[j];
    node.draggable = false;
  });
  const quick = card.querySelector('.trigger');
  quick.title = '进入场景并触发' + item.action;
  quick.addEventListener('click', () => {
    opener = quick;
  });
  actionLinks.push(quick);
  const glb = card.querySelector('.model'),
    page = card.querySelector('.web');
  glb.title = '下载' + item.cn + '完整模型';
  page.title = '下载' + item.cn + '独立 HTML';
  glb.setAttribute('aria-label', glb.title);
  page.setAttribute('aria-label', page.title);
  glb.onclick = () => saveModel(item, glb);
  page.onclick = () =>
    saveBlob(new Blob([pageBytes(item)], { type: 'text/html;charset=utf-8' }), item.name + '.html');
  grid.appendChild(card);
  views.push(a);
  el('promptTab').add(new Option('0' + item.num + '　' + item.cn, String(index)));
}
el('summary').innerHTML =
  '<i>0' + worlds.length + '</i> 个场景　 / 　<i>' + worlds.reduce((n, x) => n + x.roles, 0) + '</i> 个可跟随对象';
for (const b of toggleButtons) b.onclick = () => selectMode(b.dataset.view);
function closeScene() {
  if (frame) {
    const canvas = frame.contentDocument?.querySelector('canvas');
    canvas?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    frame.remove();
    frame = null;
  }
  stage.classList.remove('ready');
  stage.hidden = true;
  shell.inert = false;
  document.body.classList.remove('busy');
  document.title = libraryTitle;
}
function navigate() {
  const seq = ++generation;
  const [key, wanted, action, variant, style] = location.hash.slice(1).split('/');
  const i = worlds.findIndex((item) => item.id === key);
  const wasOpen = !!frame;
  if (sheet.open) sheet.close();
  closeScene();
  if (key === 'models') {
    desk.open(wanted, action, variant, style === 'motion');
    return;
  }
  desk.close();
  if (i < 0) {
    // history.back() is asynchronous. Keep the exact entry button until
    // the shelf is interactive again, including a return via browser Back.
    if (wasOpen) {
      const target = opener?.getClientRects().length ? opener : views[selected];
      target.focus({ preventScroll: true });
    }
    opener = null;
    return;
  }
  selected = i;
  const item = worlds[i];
  selectMode(Object.hasOwn(helpText, wanted) ? wanted : 'overview');
  el('current').textContent = item.cn;
  el('status').hidden = true;
  document.title = item.cn + ' · 微缩世界';
  shell.inert = true;
  stage.hidden = false;
  document.body.classList.add('busy');
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (seq !== generation) return;
      const page = document.createElement('iframe');
      frame = page;
      page.title = item.cn;
      page.dataset.worlds = 'embedded';
      const named = mode === 'follow' && /^[1-9]\d*$/.test(action) && Number(action) <= item.roles;
      page.dataset.initial = '#' + mode + (named ? '=' + action + (/^[01]$/.test(variant) ? '-' + variant : '') : '');
      if (wanted === 'tour') page.dataset.initial = '#tour';
      if (wanted === 'still' && /^[1-9]\d*$/.test(action)) page.dataset.initial = '#still=' + action;
      if (item.id === 'axiom' && wanted === 'layer' && /^[0-5]$/.test(action))
        page.dataset.initial = '#layer=' + action;
      if (item.id === 'earth' || item.id === 'axiom') {
        const earth = item.id === 'earth';
        page.otherStory = {
          title: earth ? '登上真理号' : '回到地球',
          go() {
            if (seq !== generation || page !== frame || !el('bench').hidden) return;
            // Treat both stops as one visit. Back should still reach the shelf.
            history.replaceState(null, '', earth ? '#axiom/tour' : '#earth/tour');
            navigate();
          },
        };
      }
      // Only a live embedded scene can open this reference to our own desk.
      // Suspend the same iframe. Its simulation, camera and GPU buffers stay intact.
      page.inspectSubject = (capture, resume) => {
        if (page !== frame || seq !== generation || !el('bench').hidden) {
          resume();
          return;
        }
        stage.inert = true;
        desk.freeze(capture, () => {
          stage.inert = false;
          resume();
          if (page === frame) {
            document.title = item.cn + ' · 微缩世界';
            page.focus();
            page.contentWindow.focus();
          }
        });
      };
      page.onload = () => {
        if (seq !== generation || frame !== page) return;
        stage.classList.add('ready');
        page.focus();
        page.contentWindow.focus();
        if (action === 'action' && page.contentWindow.diorama) page.contentDocument.getElementById('action').click();
      };
      page.srcdoc = pageText(item);
      stage.append(page);
    }),
  );
}
window.addEventListener('message', (e) => {
  if (!frame || e.source !== frame.contentWindow || e.data?.type !== 'worlds:back') return;
  // Return to the shelf without adding a second back/forward loop.
  if (opener) {
    history.back();
  } else {
    history.replaceState(null, '', location.href.split('#')[0]);
    navigate();
  }
});
window.addEventListener('hashchange', navigate);
function promptView() {
  const i = Number(el('promptTab').value);
  el('notice').textContent = '';
  el('brief').textContent = worlds[i].brief + '\n\n通用要求\n\n' + texts.common;
  el('brief').scrollTop = 0;
}
function showSheet(prompts) {
  el('dialogTitle').textContent = prompts ? '创作提示词' : '操作说明';
  el('instructions').hidden = prompts;
  el('texts').hidden = !prompts;
  if (prompts) {
    el('promptTab').value = String(selected);
    promptView();
  }
  sheet.showModal();
}
el('help').onclick = () => showSheet(false);
el('prompts').onclick = () => showSheet(true);
el('promptTab').onchange = promptView;
el('all').onclick = () => saveBlob(new Blob([texts.all], { type: 'text/markdown;charset=utf-8' }), texts.name);
el('copy').onclick = async () => {
  const b = el('brief');
  try {
    await navigator.clipboard.writeText(b.textContent);
    el('notice').textContent = '已复制';
  } catch {
    const sel = getSelection(),
      r = document.createRange();
    r.selectNodeContents(b);
    sel.removeAllRanges();
    sel.addRange(r);
    try {
      if (document.execCommand('copy')) {
        sel.removeAllRanges();
        el('notice').textContent = '已复制';
        return;
      }
    } catch {}
    el('notice').textContent = '已选中，请复制';
  }
};
sheet.querySelector('.close').onclick = () => sheet.close();
sheet.onclick = (e) => {
  if (e.target !== sheet) return;
  const r = sheet.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sheet.close();
};
window.addEventListener('keydown', (e) => {
  if (
    !stage.hidden ||
    !el('bench').hidden ||
    sheet.open ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    e.repeat ||
    e.target.closest?.('select, input, textarea, [contenteditable="true"]')
  )
    return;
  const k = e.key.toLowerCase(),
    pick = { o: 'overview', f: 'follow', v: 'drone' }[k];
  if (pick) selectMode(pick);
  else if (/^[1-9]$/.test(k) && Number(k) <= views.length) views[Number(k) - 1].click();
  else if (k === '?') showSheet(false);
  else return;
  e.preventDefault();
});
const desk = createBench((scene, role, form) => {
  opener = el('followAsset');
  location.hash = worlds[scene].id + '/follow/' + (role + 1) + (form === null ? '' : '/' + form);
});
selectMode('overview');
navigate();
