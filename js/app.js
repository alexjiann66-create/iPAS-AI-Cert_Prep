(function () {
  const bank = window.QUESTION_BANK;
  const app = document.getElementById('app');
  const KEY = 'ipas-quiz:' + (bank && bank.id);
  const ADVICE = {
    '資料處理與統計': '複習資料型態、敘述統計、離群值與偏態處理、資料洩漏與常見圖表。',
    '機器學習基礎': '複習各學習類型的差異、過擬合、不平衡資料與評估指標（Precision、Recall、F1）。',
    '深度學習與模型架構': '整理 CNN、RNN／LSTM、VAE、啟動函數、遷移學習各自適用的情境。',
    '生成式 AI 與大型語言模型': '複習 LLM、GAN 與擴散模型的比較、RLHF 流程、Attention 效能優化。',
    '部署與系統效能': '掌握批次與即時推論、吞吐量與延遲的取捨、RAG 索引更新。',
    '可解釋 AI': '比較 LIME、SHAP、反事實解釋與顯著性圖的用途。',
    'AI 應用與治理': '複習 AI 能力分類、產業應用、個資去識別化與金融業 AI 揭露要求。'
  };
  let stats = load(), round = null, lastSetup = { count: 10, mode: 'all', shuffleOpt: true };

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (e) { /* 無法儲存時仍可作答 */ } }

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kids.flat().filter(x => x != null && x !== false));
    return n;
  }
  const button = (text, onclick, cls, id) => el('button', { type: 'button', class: cls, id, onclick }, text);
  function show(...nodes) { app.replaceChildren(...nodes); window.scrollTo(0, 0); app.focus({ preventScroll: true }); }
  const wrongCount = () => bank.questions.filter(q => stats[q.id] && stats[q.id].wrong).length;

  function home() {
    round = null;
    const n = bank.questions.length, done = bank.questions.filter(q => stats[q.id]).length;
    const radio = (name, value, text, checked, disabled) => el('label', { class: 'row' },
      el('input', { type: 'radio', name, value, checked, disabled }), text);
    const mode = lastSetup.mode === 'wrong' && !wrongCount() ? 'all' : lastSetup.mode;
    const form = el('form', { class: 'card', onsubmit: e => {
        e.preventDefault();
        const f = new FormData(form);
        start({ count: +f.get('count'), mode: f.get('mode'), shuffleOpt: f.has('shuffle') });
      } },
      el('h2', {}, '開始練習'),
      el('p', { class: 'meta' }, `題庫 ${n} 題，已練過 ${done} 題，待複習錯題 ${wrongCount()} 題。`),
      el('fieldset', {}, el('legend', {}, '出題數量'),
        [10, 20, n].map(c => radio('count', c, c === n ? `模擬考（全部 ${n} 題）` : `${c} 題`, c === lastSetup.count))),
      el('fieldset', {}, el('legend', {}, '出題範圍'),
        radio('mode', 'all', '全部題目亂數抽題', mode === 'all'),
        radio('mode', 'fresh', '優先出沒做過與答錯過的題目', mode === 'fresh'),
        radio('mode', 'wrong', `只練錯題（${wrongCount()} 題）`, mode === 'wrong', !wrongCount())),
      el('label', { class: 'row' }, el('input', { type: 'checkbox', name: 'shuffle', checked: lastSetup.shuffleOpt }), '選項順序也打亂'),
      el('button', { type: 'submit', class: 'primary', id: 'start' }, '開始作答'));
    show(form);
  }

  function start(setup) {
    lastSetup = setup;
    const items = Quiz.pick(bank.questions, setup.count, setup.mode, stats).map(q => {
      const order = setup.shuffleOpt ? Quiz.shuffle([0, 1, 2, 3]) : [0, 1, 2, 3];
      return { q, order };
    });
    if (!items.length) return home();
    round = { items, answers: items.map(() => null), began: Date.now() };
    quiz();
  }

  function quiz() {
    const { items, answers } = round;
    const progress = el('span', { id: 'progress', role: 'status' });
    const update = () => { progress.textContent = `已作答 ${answers.filter(a => a !== null).length} / ${items.length} 題`; };
    const cards = items.map((it, i) => el('fieldset', { class: 'card', id: 'q' + i },
      el('legend', { class: 'meta' }, `第 ${i + 1} 題｜${it.q.topic}`),
      el('p', { class: 'stem' }, it.q.stem),
      it.order.map((orig, pos) => el('label', { class: 'opt' },
        el('input', { type: 'radio', name: 'q' + i, value: orig,
          onchange: () => { answers[i] = orig; update(); } }),
        `(${'ABCD'[pos]}) ${it.q.options[orig]}`))));
    const confirmBox = el('div', { role: 'alert' });
    const submit = () => {
      const blank = answers.map((a, i) => a === null ? i : -1).filter(i => i >= 0);
      if (!blank.length) return finish();
      confirmBox.replaceChildren(
        el('p', { class: 'bad' }, `還有 ${blank.length} 題未作答（未作答以答錯計）。`),
        button('回去作答', () => { confirmBox.replaceChildren(); document.getElementById('q' + blank[0]).scrollIntoView(); }, null, 'back'),
        button('仍要送出', finish, null, 'force'));
    };
    update();
    show(...cards, el('div', { class: 'bar' }, confirmBox, progress, ' ',
      button('送出答案', submit, 'primary', 'submit'),
      button('放棄本回合', home)));
  }

  function finish() {
    const { items, answers } = round;
    const g = Quiz.grade(items, answers);
    items.forEach((it, i) => {
      const s = stats[it.q.id] || { seen: 0, right: 0 };
      s.seen++; if (g.results[i]) s.right++;
      s.wrong = !g.results[i];
      stats[it.q.id] = s;
    });
    save();
    round.done = true;
    const mins = Math.floor((Date.now() - round.began) / 60000), secs = Math.floor((Date.now() - round.began) / 1000) % 60;
    const pass = g.score >= bank.passScore;
    const weak = Object.entries(g.topics).filter(([, t]) => t.correct < t.total)
      .sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total);
    const summary = el('section', { class: 'card' },
      el('h2', {}, '本回合成績'),
      el('div', { class: 'score ' + (pass ? 'ok' : 'bad'), id: 'score' }, `${g.score} 分`),
      el('p', {}, `答對 ${g.correct} / ${g.total} 題，用時 ${mins} 分 ${secs} 秒。` +
        (pass ? `已達單科及格標準 ${bank.passScore} 分。` : `距單科及格標準 ${bank.passScore} 分還差 ${bank.passScore - g.score} 分。`)),
      el('table', {}, el('tr', {}, el('th', {}, '主題'), el('th', {}, '答對')),
        Object.entries(g.topics).map(([name, t]) => el('tr', {}, el('td', {}, name), el('td', {}, `${t.correct} / ${t.total}`)))),
      el('h2', {}, '複習建議'),
      weak.length ? el('ul', {}, weak.map(([name]) => el('li', {}, el('strong', {}, name + '：'), ADVICE[name] || '')))
        : el('p', {}, '本回合全部答對。可改用「優先出沒做過的題目」擴大練習範圍。'));
    const actions = () => el('div', { class: 'card' },
      button('接續練習', () => start(lastSetup), 'primary', 'again'),
      wrongCount() ? button(`複習錯題（${wrongCount()}）`, () => start({ ...lastSetup, count: bank.questions.length, mode: 'wrong' }), null, 'review') : null,
      button('調整設定', home, null, 'settings'),
      button('停止使用', stop, null, 'stop'));
    const detail = items.map((it, i) => {
      const { q, order } = it, chosen = answers[i], L = o => 'ABCD'[order.indexOf(o)];
      return el('section', { class: 'card result' },
        el('p', { class: g.results[i] ? 'ok' : 'bad' }, el('strong', {}, `第 ${i + 1} 題　${g.results[i] ? '✓ 答對' : '✗ 答錯'}`),
          `　你的答案：${chosen === null ? '未作答' : L(chosen)}　正確答案：${L(q.answer)}`),
        el('p', { class: 'stem' }, q.stem),
        el('ul', { class: 'ans' }, order.map((o, pos) => el('li', { class: o === q.answer ? 'right' : o === chosen ? 'wrong' : null },
          `(${'ABCD'[pos]}) ${q.options[o]}${o === q.answer ? '　← 正確' : o === chosen ? '　← 你的選擇' : ''}`,
          el('span', { class: 'note' }, o === q.answer ? q.why : q.notes[o])))),
        el('p', {}, el('strong', {}, '考點提醒：'), q.tip),
        el('p', { class: 'meta' }, `${q.topic}｜原卷第 ${q.id} 題`));
    });
    show(summary, actions(), ...detail, actions());
  }

  function stop() {
    round = null;
    const seen = Object.values(stats);
    const tried = seen.reduce((s, r) => s + r.seen, 0), right = seen.reduce((s, r) => s + r.right, 0);
    const box = el('section', { class: 'card', id: 'bye' },
      el('h2', {}, '已結束練習，辛苦了！'),
      el('p', {}, `累計練過 ${seen.length} / ${bank.questions.length} 題，作答 ${tried} 次，正確率 ${tried ? Math.round(right / tried * 100) : 0}%，待複習錯題 ${wrongCount()} 題。`),
      el('p', {}, '可以直接關閉此分頁。使用公用電腦時，建議先清除紀錄。'),
      button('重新開始', home, 'primary', 'restart'),
      button('清除我的作答紀錄', e => {
        stats = {};
        try { localStorage.removeItem(KEY); } catch (err) { /* 忽略 */ }
        e.target.textContent = '紀錄已清除'; e.target.disabled = true;
      }, null, 'clear'));
    show(box);
  }

  window.addEventListener('beforeunload', e => {
    if (round && !round.done && round.answers.some(a => a !== null)) { e.preventDefault(); e.returnValue = ''; }
  });

  if (!bank || !bank.questions || !bank.questions.length) { show(el('p', { class: 'card' }, '題庫載入失敗，請確認 data/questions.js 是否存在。')); return; }
  document.getElementById('bank-title').textContent = bank.title;
  document.getElementById('bank-source').textContent = '題目來源：' + bank.source;
  home();
})();
