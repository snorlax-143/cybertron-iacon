// Parts desk state never mutates a scene. Uncommitted poses live only in this
// tab and survive visits to other characters. Download is the only write.
function createBench(follow) {
  const panel = el('bench'),
    view = el('assetView'),
    host = el('benchCanvas');
  const sceneList = el('assetScene'),
    roleList = el('assetRole'),
    partList = el('assetParts');
  const memo = new Map(),
    lookButtons = [...panel.querySelectorAll('[data-look]')];
  let stage,
    worker,
    sourceURL,
    shellID = -1,
    index = 0,
    current = null,
    historyLog = null;
  let pending = 0,
    revision = 0,
    request = 0,
    activeDrag = null,
    openViaButton = false;
  let level = 0,
    still = null,
    shapes = [],
    variant = 0;
  const shapeButtons = [...panel.querySelectorAll('[data-form]')];
  let animated = false,
    sampler = null,
    animationFrame = 0,
    playhead = 0,
    clock = 0;
  const line = el('clipLine');
  const controls = [line, el('clipRestart'), el('clipToggle'), el('clipRate')];
  const suffix = () => (animated ? '/' + variant + '/motion' : variant === 1 ? '/1' : '');
  function mode(on) {
    animated = on;
    panel.classList.toggle('animated', on);
    el('stillMode').setAttribute('aria-pressed', String(!on));
    el('motionMode').setAttribute('aria-pressed', String(on));
    el('assetDownload').querySelector('span').textContent = on ? '动作' : '下载';
  }
  function playLabel(on) {
    const toggle = el('clipToggle');
    const label = on ? '暂停' : current?.motion && playhead >= current.duration ? '重播' : '播放';
    toggle.setAttribute('aria-label', label + '动作');
    toggle.querySelector('span').textContent = label;
    toggle.querySelector('path').setAttribute('d', on ? 'M8 5v14M16 5v14' : 'm6 4 13 8-13 8Z');
  }
  function stop() {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    clock = animationFrame = 0;
    playLabel(false);
  }
  function stopSample() {
    stop();
    if (sampler) {
      sampler.worker.terminate();
      URL.revokeObjectURL(sampler.url);
      sampler = null;
    }
  }
  function setTime(t) {
    if (!current?.motion) return;
    playhead = clamp(t, 0, current.duration);
    current.seek(playhead);
    line.value = playhead;
    el('clipTime').textContent = playhead.toFixed(2) + ' / ' + current.duration.toFixed(2) + ' s';
  }
  function start(from = playhead) {
    if (!current?.motion || animationFrame) return;
    setTime(from >= current.duration ? 0 : from);
    playLabel(true);
    function advance(ms) {
      if (!animated || !current?.motion || panel.hidden) {
        stop();
        return;
      }
      const dt = clock ? clamp(ms - clock, 0, 112) * 0.001 : 0;
      clock = ms;
      setTime(playhead + dt * Number(el('clipRate').value));
      drawNow();
      if (playhead >= current.duration) stop();
      else animationFrame = requestAnimationFrame(advance);
    }
    animationFrame = requestAnimationFrame(advance);
  }
  function sample(id, form, serial) {
    const item = worlds[shellID];
    const valid = () => serial === request && animated && !panel.hidden;
    const error = (err) => {
      if (!valid()) return;
      stopSample();
      mode(false);
      load(index, variant);
      say('动作加载失败。' + err.message);
    };
    const title = '正在计算 ' + roleList.options[id].textContent + ' 的动作';
    loading(title);
    const code =
      modelSource(item) +
      '\n' +
      assembler.motion +
      '\nself.onmessage=e=>{try{const {binary}=buildAction(e.data.id,e.data.form,n=>self.postMessage({n}));self.postMessage({binary});}catch(err){self.postMessage({error:err.message});}};';
    let url;
    try {
      url = URL.createObjectURL(new Blob(["'use strict';\n", code], { type: 'text/javascript' }));
      const w = new Worker(url);
      sampler = { worker: w, url };
      w.onerror = error;
      w.onmessage = ({ data }) => {
        if (!valid()) return;
        if (data.error) {
          error(Error(data.error));
          return;
        }
        if (!data.binary) {
          el('assetLoading').textContent = title + '　' + Math.round(data.n * 100) + '%';
          return;
        }
        stopSample();
        show(data.binary, serial).catch(error);
      };
      w.postMessage({ id, form });
    } catch (e) {
      if (url && !sampler) URL.revokeObjectURL(url);
      error(e);
    }
  }
  el('stillMode').onclick = () => {
    if (animated && !still) {
      mode(false);
      load(index, variant);
    }
  };
  el('motionMode').onclick = () => {
    if (!animated && !still && current) {
      mode(true);
      load(index, variant);
    }
  };
  el('clipToggle').onclick = () => (animationFrame ? stop() : start());
  el('clipRestart').onclick = () => {
    stop();
    start(0);
  };
  line.oninput = () => {
    setTime(+line.value);
    stop();
    draw();
  };
  document.addEventListener('visibilitychange', () => {
    clock = 0;
  });

  const setBack = (s) => {
    el('deskBack').title = s;
    el('deskBack').setAttribute('aria-label', s);
  };
  const num = (n) => String(n).padStart(2, '0');
  const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
  const axes = ['X', 'Y', 'Z'].map((symbol, i) => {
    const group = document.createElement('label');
    group.className = 'partAxis';
    const title = symbol + ' 轴旋转角度';
    const colour = ['#ff967f', '#8be3b7', '#8ab7ff'][i];
    const range = document.createElement('input'),
      number = document.createElement('input');
    range.type = 'range';
    range.style.accentColor = colour;
    number.type = 'number';
    number.inputMode = 'numeric';
    for (const input of [range, number]) {
      input.min = -180;
      input.max = 180;
      input.step = 1;
      input.value = 0;
      input.setAttribute('aria-label', title + (input === number ? '数值' : ''));
      input.disabled = true;
    }
    const label = document.createElement('span');
    label.textContent = symbol;
    label.style.color = colour;
    const unit = document.createElement('em');
    unit.textContent = '°';
    group.append(label, range, number, unit);
    el('jointAxes').append(group);
    range.oninput = () => changeAngle(i, +range.value);
    range.onchange = range.onblur = () => finish();
    number.oninput = () => {
      if (number.value !== '') changeAngle(i, clamp(Math.round(+number.value), -180, 180), true);
    };
    number.onchange = number.onblur = () => {
      if (number.value === '') changeAngle(i, 0);
      finish();
      reflectPose();
    };
    number.onkeydown = (e) => {
      if (e.key === 'Enter') number.blur();
    };
    return { range, number };
  });
  for (const [i, item] of worlds.entries()) sceneList.add(new Option('0' + item.num + '　' + item.cn, String(i)));
  function drawNow() {
    if (!stage || !current || panel.hidden) return;
    stage.draw();
    const pin = el('pin'),
      p = stage.pin();
    pin.hidden = !p || p.some((a) => a < 0 || a > 1);
    if (!pin.hidden) {
      pin.style.left = host.offsetLeft + p[0] * host.offsetWidth + 'px';
      pin.style.top = host.offsetTop + p[1] * host.offsetHeight + 'px';
    }
  }
  function draw() {
    if (!pending)
      pending = requestAnimationFrame(() => {
        pending = 0;
        drawNow();
      });
  }
  const resize = new ResizeObserver(() => {
    if (!panel.hidden) draw();
  });
  resize.observe(host);
  function reflectPose(skip = null) {
    const node = current && stage.state.selected ? current.nodes[stage.state.selected] : null;
    const modified = current?.changed();
    for (const [i, inputs] of axes.entries()) {
      for (const input of Object.values(inputs)) {
        input.disabled = !node;
        if (input !== skip) input.value = String(node?.angles[i] || 0);
      }
    }
    el('poseUndo').disabled = !historyLog?.undo.length && !activeDrag;
    el('poseRedo').disabled = !historyLog?.redo.length || !!activeDrag;
    el('jointReset').disabled = !node?.angles.some(Boolean);
    el('poseReset').disabled = !modified;
    el('assetFocus').disabled = !node;
    el('benchHint').textContent = modified
      ? still
        ? '请在返回跟随前下载 GLB。姿态调整只保存在下载的模型里。'
        : '下载 GLB 保留姿态。刷新页面会重置。'
      : node
        ? '子部件跟随父部件旋转。双击放大，复位视角返回全身。'
        : '点选模型或在列表中选部件，拖动滑杆调节角度。';
    el('assetDownload').title = current?.motion
      ? '下载当前带动作的 GLB'
      : modified
        ? '下载调整姿态后的 GLB'
        : '下载此角色的 GLB';
  }
  function snapshot() {
    return {
      id: stage.state.selected,
      values: current.joints.filter((j) => j.angles.some(Boolean)).map((j) => [j.i, ...j.angles]),
    };
  }
  function restore(x) {
    for (const joint of current.joints) joint.angles = [0, 0, 0];
    const values = x?.values || [];
    for (const [i, a, b, c] of values) current.nodes[i].angles = [a, b, c];
    const id = x?.id || 0;
    stage.state.selected = id;
    partList.value = String(id);
    historyLog.state = snapshot();
    reflectPose();
    draw();
  }
  function finish() {
    if (!activeDrag || !current) return;
    const next = snapshot();
    if (JSON.stringify(activeDrag.values) !== JSON.stringify(next.values)) {
      historyLog.undo.push(activeDrag);
      if (historyLog.undo.length > 60) historyLog.undo.shift();
      historyLog.redo.length = 0;
      historyLog.state = next;
    }
    activeDrag = null;
    reflectPose();
    draw();
  }
  function changeAngle(i, n, typing = false) {
    if (!current || !stage.state.selected || !Number.isFinite(n)) return;
    if (!activeDrag) activeDrag = snapshot();
    current.nodes[stage.state.selected].angles[i] = n;
    reflectPose(typing ? axes[i].number : null);
    draw();
  }
  function resetJoint(all) {
    finish();
    if (!current) return;
    activeDrag = snapshot();
    for (const n of current.joints) if (all || n.i === stage.state.selected) n.angles = [0, 0, 0];
    finish();
  }
  function stepUndo(redo) {
    finish();
    if (!current || current.motion) return;
    const { undo: a, redo: b } = historyLog;
    const [from, to] = redo ? [b, a] : [a, b];
    if (!from.length) return;
    to.push(snapshot());
    restore(from.pop());
  }
  function select(id) {
    if (!current || !stage) return;
    finish();
    stage.state.selected = current.nodes[id]?.owner?.i || 0;
    partList.value = String(stage.state.selected);
    historyLog.state = snapshot();
    reflectPose();
    draw();
  }
  function look(n) {
    level = n;
    if (stage) stage.state.look = n;
    for (const e of lookButtons) e.setAttribute('aria-pressed', String(Number(e.dataset.look) === n));
    draw();
  }
  function setGap() {
    const v = Number(el('assetGap').value);
    el('gapPercent').textContent = v + '%';
    if (stage) stage.state.gap = v / 100;
    draw();
  }
  function interact(canvas) {
    const hands = new Map();
    const zoom = (k) => {
      stage.state.zoom = clamp(stage.state.zoom * k, 0.125, 3.2);
    };
    let lastTap = null;
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.onpointerdown = (e) => {
      if (!current) return;
      canvas.setPointerCapture(e.pointerId);
      const x = e.clientX,
        y = e.clientY;
      if (hands.size) for (const h of hands.values()) h.moved = true;
      hands.set(e.pointerId, { x, y, ox: x, oy: y, pan: e.button !== 0 || e.shiftKey, moved: hands.size > 0 });
    };
    canvas.onpointermove = (e) => {
      if (!current) return;
      const h = hands.get(e.pointerId);
      if (!h) return;
      const s = stage.state,
        x = e.clientX,
        y = e.clientY,
        dx = x - h.x,
        dy = y - h.y;
      if (Math.hypot(x - h.ox, y - h.oy) > 4) h.moved = true;
      if (!h.moved) return;
      if (hands.size >= 2) {
        const u = [...hands.values()].find((q) => q !== h);
        const r = Math.hypot(h.x - u.x, h.y - u.y),
          d = Math.hypot(x - u.x, y - u.y);
        if (d > 2 && r > 2) zoom(r / d);
        stage.pan(dx * 0.5, dy * 0.5);
      } else if (h.pan) stage.pan(dx, dy);
      else {
        s.yaw -= dx * 0.427;
        s.pitch = clamp(s.pitch + dy * 0.369, -79, 86);
      }
      h.x = x;
      h.y = y;
      draw();
    };
    canvas.onpointerup = (e) => {
      const h = hands.get(e.pointerId);
      hands.delete(e.pointerId);
      if (!h || h.moved || h.pan || !current) return;
      const now = performance.now(),
        x = e.clientX,
        y = e.clientY;
      select(stage.pick(x, y));
      if (lastTap && now - lastTap.now < 349 && Math.hypot(lastTap.x - x, lastTap.y - y) < 25) {
        stage.focus();
        lastTap = null;
        draw();
      } else lastTap = { x, y, now };
    };
    canvas.onpointercancel = canvas.onlostpointercapture = (e) => hands.delete(e.pointerId);
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (!current) return;
        zoom(Math.exp(clamp(e.deltaY * 0.00117, -0.52, 0.52)));
        draw();
      },
      { passive: false },
    );
    canvas.onkeydown = (e) => {
      if (!current) return;
      const s = stage.state;
      if (e.key === 'ArrowLeft') s.yaw += 12;
      else if (e.key === 'ArrowRight') s.yaw -= 12;
      else if (e.key === 'ArrowDown') s.pitch = clamp(s.pitch - 9, -79, 86);
      else if (e.key === 'ArrowUp') s.pitch = clamp(s.pitch + 9, -79, 86);
      else if (e.key === '+' || e.key === '=') zoom(0.817);
      else if (e.key === '-') zoom(1.224);
      else if (e.key === 'Home') stage.reset();
      else return;
      e.preventDefault();
      draw();
    };
  }
  function mountCanvas() {
    if (stage) return;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', '三维模型，方向键旋转，加减键缩放');
    canvas.tabIndex = 0;
    host.replaceChildren(canvas);
    stage = displayStage(canvas);
    interact(canvas);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (canvas === host.firstChild && !panel.hidden) loading('图形上下文已中断，正在等待恢复。');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      if (canvas !== host.firstChild || panel.hidden) return;
      stage = null;
      mountCanvas();
      if (still) loadStill();
      else load(index, variant);
    });
  }
  function disposeWorker() {
    stopSample();
    request++;
    revision++;
    worker?.terminate();
    worker = null;
    if (sourceURL) URL.revokeObjectURL(sourceURL);
    sourceURL = null;
  }
  function loading(text) {
    for (const ctrl of controls) ctrl.disabled = true;
    el('motionMode').disabled = true;
    el('clipLabel').textContent = '动作预览';
    el('clipTime').textContent = '0.00 s';
    el('clipInfo').textContent = '';
    line.value = 0;
    el('assetLoading').textContent = text;
    el('assetLoading').hidden = false;
    el('assetDownload').disabled = true;
    el('followAsset').disabled = true;
    el('pin').hidden = true;
    view.classList.add('pending');
  }
  function updateAddress() {
    const hash = '#models/' + worlds[shellID].id + '/' + (index + 1) + suffix();
    if (location.hash !== hash) history.replaceState(null, '', hash);
  }
  function load(i, form = 0) {
    finish();
    if (!worker || !roleList.length) return;
    stopSample();
    index = (i + roleList.length) % roleList.length;
    roleList.value = String(index);
    const options = shapes[index] || [];
    variant = form === 1 && options.length === 2 ? 1 : 0;
    el('assetForms').hidden = options.length !== 2;
    for (const [i, b] of shapeButtons.entries()) {
      b.textContent = options[i]?.name || '';
      b.setAttribute('aria-pressed', String(i === variant));
    }
    current = historyLog = null;
    reflectPose();

    loading('正在读取 ' + roleList.options[index].textContent);
    partList.replaceChildren();
    partList.disabled = true;
    updateAddress();
    const serial = ++request;
    if (animated) sample(index, variant, serial);
    else worker.postMessage({ i: index, variant, request: serial });
  }
  async function show(blob, serial) {
    const active = () => serial === request && !panel.hidden;
    const data = assemblyKit.asset(await blob.arrayBuffer(), blob);
    if (!active()) return;
    const images = await Promise.all(
      data.images.map((pic) => createImageBitmap(pic, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })),
    );
    try {
      if (!active()) return;
      stage.load(data, images);
    } finally {
      for (const img of images) img.close();
    }
    const key = shellID + '-' + index + '-' + variant;
    current = data;
    historyLog = (still ? still.log : data.motion ? null : memo.get(key)) || { state: null, undo: [], redo: [] };
    if (still) still.log = historyLog;
    else if (!data.motion) memo.set(key, historyLog);
    el('assetIndex').textContent = still
      ? '定格  /  ' + still.seconds.toFixed(2) + ' s'
      : 'NO. ' + num(index + 1) + '  /  ' + num(roleList.length);
    el('assetName').textContent = data.name;
    el('assetStats').textContent =
      data.count.toLocaleString('en-US') + ' 个三角面　·　' + data.joints.length + ' 个关节';
    const joints = [...data.joints].sort((a, b) =>
      a.labels.join(' ').localeCompare(b.labels.join(' '), 'zh-Hans-CN', { numeric: true }),
    );
    partList.replaceChildren(
      new Option('选择部件', '0'),
      ...joints.map((j) => new Option(j.labels.join(' › '), String(j.i))),
    );
    partList.disabled = false;
    el('assetGap').value = 0;
    setGap();
    look(level);
    restore(historyLog.state);
    if (data.motion) {
      line.max = String(data.duration);
      el('clipLabel').textContent = data.motion;
      el('clipInfo').textContent = '原场景动作 · ' + data.doc.scenes[0].extras.rate + ' 次采样 / 秒';
      el('assetStats').textContent = data.motion + '　·　' + data.duration.toFixed(2) + ' s';
      for (const ctrl of controls) ctrl.disabled = false;
      start(0);
    }
    el('motionMode').disabled = false;
    el('assetLoading').hidden = true;
    view.classList.remove('pending');
    host.firstChild.setAttribute('aria-label', data.name + ' 三维模型，方向键旋转，加减键缩放');
    drawNow();
    el('assetDownload').disabled = false;
    el('followAsset').disabled = !!still;
    document.title = data.name + ' · 模型库';
  }
  function loadScene(i, which = 0, form = 0) {
    finish();
    disposeWorker();
    const mark = revision;
    const valid = () => mark === revision && !panel.hidden;
    const item = worlds[i];
    shellID = i;
    sceneList.value = String(i);
    current = historyLog = null;
    roleList.replaceChildren();
    roleList.disabled = partList.disabled = true;
    partList.replaceChildren();
    reflectPose();
    loading('正在构建 ' + item.cn);
    el('prevModel').disabled = el('nextModel').disabled = true;
    try {
      mountCanvas();
      const build =
        modelSource(item) +
        '\nconst roster=make(' +
        item.time +
        ',-1,null,true);' +
        'self.onmessage=(e)=>{const {i,variant,request}=e.data;try{const {binary}=roster.get(i,variant);self.postMessage({binary,request});}' +
        'catch(err){self.postMessage({error:err.message,request});}};self.postMessage({list:roster.actors,forms:roster.forms});';
      sourceURL = URL.createObjectURL(new Blob(["'use strict';\n", build], { type: 'text/javascript' }));
      worker = new Worker(sourceURL);
      worker.onerror = (e) => {
        if (valid()) loading('模型库启动失败。' + (e.message || '请使用支持离线 Web Worker 的浏览器。'));
      };
      worker.onmessage = ({ data }) => {
        if (!valid()) return;
        if (data.list) {
          shapes = data.forms;
          roleList.replaceChildren(...data.list.map((s, n) => new Option(s, String(n))));
          el('prevModel').disabled = el('nextModel').disabled = roleList.disabled = false;
          load(clamp(which, 0, roleList.length - 1), form);
        } else if (data.request === request) {
          if (data.error) loading('无法生成模型。' + data.error);
          else
            show(data.binary, data.request).catch((err) => {
              if (valid() && data.request === request) loading('读取模型失败。' + err.message);
            });
        }
      };
    } catch (e) {
      loading('无法显示模型。' + e.message);
    }
  }
  function loadStill() {
    const token = ++request;
    loading('正在读取 ' + still.subject);
    show(still.binary, token).catch((err) => {
      if (still && token === request) loading('读取模型失败。' + err.message);
    });
  }
  function freeze(capture, returnToScene) {
    history.pushState({ pose: true }, '');
    mode(false);
    still = { ...capture, returnToScene };
    panel.hidden = false;
    panel.classList.add('frozen');
    el('assetForms').hidden = true;
    el('status').hidden = true;
    setBack('返回跟随');
    el('deskBack').focus({ preventScroll: true });
    el('assetGap').value = 0;
    partList.replaceChildren();
    partList.disabled = true;
    reflectPose();
    panel.querySelector('.benchSettings').scrollTop = 0;
    try {
      mountCanvas();
      loadStill();
    } catch (e) {
      loading('无法显示模型。' + e.message);
    }
  }
  function close() {
    if (panel.hidden) return;
    finish();
    panel.hidden = true;
    disposeWorker();
    host.replaceChildren();
    if (pending) cancelAnimationFrame(pending);
    pending = 0;
    stage?.dispose();
    stage = null;
    current = historyLog = null;
    el('status').hidden = true;
    if (still) {
      const cb = still.returnToScene;
      still = null;
      panel.classList.remove('frozen');
      setBack('返回场景库');
      cb();
      return;
    }
    shell.inert = false;
    document.body.classList.remove('busy');
    openViaButton = false;
    el('openBench').focus({ preventScroll: true });
  }
  function open(key, n, form, motion = false) {
    if (still) close();
    mode(motion);
    panel.hidden = false;
    panel.querySelector('.benchSettings').scrollTop = 0;
    shell.inert = true;
    document.body.classList.add('busy');
    el('status').hidden = true;
    const i = worlds.findIndex((x) => x.id === key);
    const which = /^\d+$/.test(n) ? Number(n) - 1 : 0;
    document.title = '模型库 · 微缩世界';
    loadScene(i < 0 ? 0 : i, which, form === '1' ? 1 : 0);
    el('deskBack').focus({ preventScroll: true });
  }
  // Same-URL history entry keeps browser Back in the original live scene.
  window.addEventListener('popstate', () => {
    if (still && !history.state?.pose) close();
  });
  function back() {
    if (still) {
      if (history.state?.pose) history.back();
      else close();
      return;
    }
    if (openViaButton) {
      openViaButton = false;
      history.back();
    } else {
      history.replaceState(null, '', location.href.split('#')[0]);
      navigate();
    }
  }
  el('openBench').onclick = () => {
    openViaButton = true;
    location.hash =
      'models/' + worlds[shellID < 0 ? selected : shellID].id + '/' + (shellID < 0 ? 1 : index + 1) + suffix();
  };
  el('deskBack').onclick = back;
  panel.querySelector('.poseBack').onclick = back;
  el('followAsset').onclick = () => {
    if (current && !still) follow(shellID, index, shapes[index]?.length ? variant : null);
  };
  for (const b of shapeButtons)
    b.onclick = () => {
      if (!still && variant !== Number(b.dataset.form)) load(index, Number(b.dataset.form));
    };
  el('prevModel').onclick = () => load(index - 1);
  el('nextModel').onclick = () => load(index + 1);
  sceneList.onchange = () => loadScene(+sceneList.value);
  roleList.onchange = () => load(+roleList.value);
  partList.onchange = () => select(+partList.value);
  for (const b of lookButtons) b.onclick = () => look(+b.dataset.look);
  el('assetGap').oninput = setGap;
  el('assetHome').onclick = () => {
    stage?.reset();
    draw();
  };
  el('assetFocus').onclick = () => {
    stage?.focus();
    draw();
  };
  el('jointReset').onclick = () => resetJoint(false);
  el('poseReset').onclick = () => resetJoint(true);
  el('poseUndo').onclick = () => stepUndo(false);
  el('poseRedo').onclick = () => stepUndo(true);
  el('assetDownload').onclick = () => {
    if (!current) return;
    finish();
    const { yaw, pitch } = stage.state;
    const data = current.exportPose(yaw, pitch);
    const name =
      num((still?.role ?? index) + 1) +
      '-' +
      current.name +
      (still ? '-' + still.seconds.toFixed(2) + 's' : variant ? '-' + shapes[index][variant].name : '') +
      (current.motion ? '-动作' : current.changed() ? '-姿态' : '') +
      '.glb';
    saveBlob(data, name);
    say(name + '　' + (data.size / 1e6).toFixed(2) + ' MB');
  };
  window.addEventListener('keydown', (e) => {
    if (panel.hidden || e.altKey) return;
    if (current?.motion && e.key === ' ' && !e.repeat && !['BUTTON', 'SELECT'].includes(e.target.tagName)) {
      e.preventDefault();
      if (animationFrame) stop();
      else start();
      return;
    }
    if (e.key === 'Escape') {
      back();
      e.preventDefault();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.target.type !== 'number') {
      const k = e.key.toLowerCase();
      if (k === 'z' || k === 'y') {
        stepUndo(k === 'y' || e.shiftKey);
        e.preventDefault();
      }
    }
  });
  return { open, close, freeze };
}
