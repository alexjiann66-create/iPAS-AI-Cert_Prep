// 純邏輯（不碰畫面），瀏覽器與 Node 測試共用
(function (root) {
  function shuffle(list, rand = Math.random) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // mode: all=全部亂數 / fresh=優先未做過與答錯 / wrong=只練錯題
  function pick(questions, count, mode, stats, rand) {
    const rec = q => stats[q.id];
    let pool = shuffle(questions, rand);
    if (mode === 'wrong') pool = pool.filter(q => rec(q) && rec(q).wrong);
    if (mode === 'fresh') {
      const rank = q => !rec(q) ? 0 : rec(q).wrong ? 1 : 2 + rec(q).seen;
      pool.sort((a, b) => rank(a) - rank(b));
    }
    return shuffle(pool.slice(0, count), rand);
  }
  function grade(items, answers) {
    const topics = {};
    let correct = 0;
    const results = items.map((it, i) => {
      const ok = answers[i] === it.q.answer;
      const t = topics[it.q.topic] || (topics[it.q.topic] = { total: 0, correct: 0 });
      t.total++;
      if (ok) { correct++; t.correct++; }
      return ok;
    });
    return { results, correct, total: items.length, score: Math.round(correct / items.length * 100), topics };
  }
  const api = { shuffle, pick, grade };
  if (typeof module !== 'undefined') module.exports = api; else root.Quiz = api;
})(this);
