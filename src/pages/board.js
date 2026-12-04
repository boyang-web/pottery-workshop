// 开发者看板 · 只读渲染。内容取自 research.js / craft.js / lessons.js 的知识文本，改源文件后刷新即可。
(() => {
  const lessons = window.replication?.lessons || [];
  const craft = window.craft;
  const library = window.POTTERY_LIBRARY || [];
  const $ = sel => document.querySelector(sel);
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const link = (text, url) => {
    const a = el('a', text);
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    return a;
  };

  // ---------- 导航 ----------
  // 关卡数量会随内容扩充增长，导航改用折叠菜单，避免页头被撑高。
  const nav = $('#nav');
  const jumpLabel = el('label', '跳转到', 'jumpLabel');
  const jump = el('select');
  jump.setAttribute('aria-label', '跳转到章节');
  const options = [
    ...lessons.map((l, i) => [`第${i + 1}关 ${l.title}`, '#lesson-' + l.id]),
    ['知识库', '#knowledge'],
    ['扩充方式', '#recipe']
  ];
  for (const [label, hash] of options) {
    const o = el('option', label); o.value = hash; jump.append(o);
  }
  jump.onchange = () => {
    const target = document.querySelector(jump.value);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  jumpLabel.append(jump);
  nav.append(jumpLabel);

  // ---------- 关卡资料卡 ----------
  const noteTitles = ['器物与时代', '读器与构造', '泥料与烧成'];
  const stageNames = { material: '识泥', shape: '塑形', pattern: '落纹', fire: '烧成' };
  const tagColors = { material: '#7d5343', shape: '#8a6d3d', pattern: '#41608c', fire: '#a95433' };

  lessons.forEach((item, index) => {
    const notes = craft.notes[item.id];
    const card = el('article', null, 'lesson');
    card.id = 'lesson-' + item.id;

    // 卡头：器物一览
    const head = el('div', null, 'lessonhead');
    const img = el('img'); img.src = 'assets/collection/' + item.id + '.jpg'; img.alt = item.object;
    const meta = el('div', null, 'meta');
    meta.append(
      el('small', `第 ${index + 1} 关 · ${item.period}`),
      el('h2', item.title),
      el('p', item.object + ' · '+item.museum+'藏', 'objline'),
      el('p', `${craft.clays[notes.clay][0]} · ${craft.routes[notes.route][0]}`, 'badgeline')
    );
    const actions = el('div', null, 'actions');
    actions.append(link('馆藏原文 ↗', item.source));
    head.append(img, meta, actions);
    card.append(head);

    // 知识正文：机制叙述
    const body = el('div', null, 'lessonbody');
    const blocks = [
      ['器形', item.shape],
      ['装饰', item.pattern],
      ['烧成', item.firing],
      ['文化', item.culture]
    ];
    blocks.forEach(([t, d]) => {
      const sec = el('section');
      sec.append(el('h3', t), el('p', d));
      body.append(sec);
    });
    card.append(body);

    // 研习长文
    const study = el('div', null, 'studycard');
    study.append(el('h3', '研习长文'));
    notes.texts.forEach((text, i) => {
      const sec = el('section');
      sec.append(el('h4', noteTitles[i]), el('p', text));
      study.append(sec);
    });
    card.append(study);

    // 馆藏深读挂卡
    const entries=(window.POTTERY_KNOWLEDGE||[]).filter(e=>e.cat==='馆藏深读' && e.url?.includes(item.page));
    if (entries.length) {
      const deep = el('div', null, 'notewrap deep');
      deep.append(el('h3', '馆藏深读'));
      const grid = el('div', null, 'notes wide');
      entries.forEach(entry => {
        const n = el('div', null, 'note wide');
        n.append(el('b', entry.title));
        entry.paras.forEach(p => n.append(el('p', p)));
        const srcLine = el('p', null, 'src');
        srcLine.append('来源：' + (entry.source || '陶艺通识'));
        if (entry.url) srcLine.append(' · ', link('原文 ↗', entry.url));
        n.append(srcLine);
        grid.append(n);
      });
      deep.append(grid);
      card.append(deep);
    }

    // 关联手记
    const related = library.filter(c => c.url.includes(item.page));
    const notesWrap = el('div', null, 'notewrap');
    notesWrap.append(el('h3', '工艺手记'));
    if (related.length) {
      const grid = el('div', null, 'notes');
      related.forEach(c => {
        const n = el('div', null, 'note');
        n.append(el('small', stageNames[c.stage] || c.stage), el('b', c.title), el('p', c.body), link('来源 ↗', c.url));
        grid.append(n);
      });
      notesWrap.append(grid);
    } else {
      notesWrap.append(el('p', '暂无直接针对这件器物的手记，可先阅读泥料与烧成的通用内容。', 'dim'));
    }
    card.append(notesWrap);
    $('#cards').append(card);
  });

  // ---------- 知识库 ----------
  const kb = window.POTTERY_KNOWLEDGE || [];
  const kbNav = el('a', '知识库');kbNav.href='#knowledge';
  nav.append(kbNav);
  const kbBody = $('#knowledgeBody');
  if (kb.length) {
    const cats = [...new Set(kb.map(k => k.cat))];
    const countLine = el('p', `${kb.length} 条 · ${cats.length} 个章节`, 'kbCount');
    kbBody.append(countLine);
    const details = el('details', null, 'kbcat');
    details.open = true;
    const summary = el('summary');
    summary.append(el('b', '馆藏深读'), el('span', '挂在各关资料卡内', 'dim'));
    details.append(summary);
    const inner = el('div', null, 'kbinner');
    kb.forEach((entry, i) => {
      if (entry.cat !== '馆藏深读') return;
      const n = el('article', null, 'kbentry');
      n.append(el('h4', entry.title));
      entry.paras.forEach(p => n.append(el('p', p)));
      const srcLine = el('p', null, 'src');
      srcLine.append('来源：' + (entry.source || '陶艺通识'));
      if (entry.url) srcLine.append(' · ', link('原文 ↗', entry.url));
      n.append(srcLine);
      inner.append(n);
    });
    details.append(inner);
    kbBody.append(details);
    cats.filter(c => c !== '馆藏深读').forEach(cat => {
      const det = el('details', null, 'kbcat');
      const sum = el('summary');
      sum.append(el('b', cat), el('span', kb.filter(k => k.cat === cat).length + ' 条', 'dim'));
      det.append(sum);
      const wrap = el('div', null, 'kbinner');
      kb.forEach(entry => {
        if (entry.cat !== cat) return;
        const n = el('article', null, 'kbentry');
        n.append(el('h4', entry.title));
        entry.paras.forEach(p => n.append(el('p', p)));
        const srcLine = el('p', null, 'src');
        srcLine.append('来源：' + (entry.source || '陶艺通识'));
        if (entry.url) srcLine.append(' · ', link('原文 ↗', entry.url));
        n.append(srcLine);
        wrap.append(n);
      });
      det.append(wrap);
      kbBody.append(det);
    });
  } else {
    kbBody.append(el('p', 'knowledge.js 尚未提供条目。', 'dim'));
  }

  // ---------- 扩充方式（自然语言） ----------
  const recipe = $('#recipeBody');
  [
    ['选一件有代表性的器物', '优先选馆藏方有清晰正面照、尺寸记载和工艺描述的藏品；器形要有可辨认的轮廓特征（撇口、收腹、长颈等），这样临制时才有明确的观察目标。'],
    ['提炼观察要点', '从馆藏描述里拆出三件事：这件器物的轮廓怎么走（哪些部位收、哪些部位放）、装饰落在什么位置（纹带、独立主题还是贴塑构件）、用什么泥和什么烧法。它们会变成关卡的任务和评级依据。'],
    ['写知识文本', '按固定结构写三段：器物与时代（年代、尺寸、馆藏如何描述它）、读器与构造（带玩家看部位与比例）、泥料与烧成（材质怎么呈现、烧成路线为什么这么选）。语言保持观察式的，不堆术语。'],
    ['准备教学素材', '一张干净的对照图，必要时补一张内壁或细节图；再为这件器物配几条带来源的工艺手记，玩家在对应工序里会自然读到。'],
    ['确定解锁位置', '新关卡的器形难度应当比前面略高（部位更多、比例更挑剔），完成研习并取得纹饰钱与工艺钱后解锁当地技法，让玩家始终在能力边缘练习。']
  ].forEach(([t, d]) => {
    const li = el('li');
    li.append(el('b', t), el('p', d));
    recipe.append(li);
  });
})();
