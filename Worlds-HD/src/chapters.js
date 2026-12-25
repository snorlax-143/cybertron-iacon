// Only the two-chapter edition includes this rail. An anchor opens an
// authored world state, so it remains a live scene on either side of a cut.
el('library').querySelector('.mark').innerHTML = `
  <g stroke="#f8b860" stroke-linejoin="round" stroke-width="1.9" fill="none">
    <path d="M22 29v8h-6v4h16v-4h-6v-8M22 22h4M21 13h6" />
    <path d="M4 15Q5 12 8 11L17 9Q22 8 22 13V24Q22 28 18 29L9 31Q3 32 3 25Z M44 15Q43 12 40 11L31 9Q26 8 26 13V24Q26 28 30 29L39 31Q45 32 45 25Z" />
    <g stroke="#9cd8e9"><circle cx="13" cy="20" r="6.2"/><circle cx="35" cy="20" r="6.2"/></g>
    <path stroke="#f9fffc" stroke-linecap="round" d="M10 20q0-3 3-3M32 20q0-3 3-3"/>
  </g>`;
for (const [i, item] of worlds.entries()) {
  const earth = item.id === 'earth';
  const card = views[i].closest('article');
  const title = card.querySelector('.cardInfo');
  const copy = document.createElement('span');
  copy.className = 'storyCopy';
  copy.textContent = earth
    ? '瓦力翻开一个旧铁盒。满城废铁之间，一株绿芽在旧靴里冒出了头。'
    : '跟着瓦力搭上回收飞船，从接驳机库登上穿梭着悬浮椅的乘客大道。';
  title.append(copy);
  const scenes = earth
    ? [
        ['压块', 'still/3'],
        ['新芽', 'still/4'],
        ['降落', 'still/5'],
        ['雨夜', 'still/10'],
      ]
    : [
        ['接驳', 'still/4'],
        ['清扫', 'still/6'],
        ['舰桥', 'still/9'],
        ['展开', 'layer/2'],
      ];
  const nav = document.createElement('nav');
  nav.className = 'moments';
  nav.setAttribute('aria-label', item.cn + '分镜');
  for (const [j, [label, path]] of [['导览 46″', 'tour'], ...scenes].entries()) {
    const a = document.createElement('a');
    a.href = '#' + item.id + '/' + path;
    a.textContent = label;
    a.title =
      j === 0
        ? '播放' + item.cn + '实时导览'
        : label + (path.startsWith('still/') ? ' · 空格继续播放' : ' · 分层观察甲板');
    a.addEventListener('click', () => {
      opener = a;
    });
    nav.append(a);
  }
  card.querySelector('.visit').after(nav);
  const b = card.querySelector('.model');
  const chooser = document.createElement('select');
  chooser.className = 'modelMoment';
  chooser.setAttribute('aria-label', item.cn + '模型版本');
  chooser.add(new Option(earth ? '递出幼苗' : '接驳剖面', ''));
  for (const [j, v] of item.views.entries()) chooser.add(new Option(v.file.slice(3), String(j)));
  b.before(chooser);
  const updateChoice = () => {
    b.title = '下载' + item.cn + ' · ' + chooser.selectedOptions[0].textContent + ' GLB';
    b.setAttribute('aria-label', b.title);
  };
  updateChoice();
  chooser.onchange = updateChoice;
  b.innerHTML = icon('cube') + '下载 GLB';
  b.onclick = async () => {
    chooser.disabled = true;
    try {
      await saveModel(item, b, chooser.value === '' ? null : item.views[+chooser.value]);
    } finally {
      chooser.disabled = false;
    }
  };
}
