// 題庫與邏輯檢查：node tests/check.js
const assert = require('assert');
global.window = {};
require('../data/questions.js');
const Quiz = require('../js/quiz.js');
const qs = window.QUESTION_BANK.questions;
assert.strictEqual(new Set(qs.map(q => q.id)).size, qs.length, '題號重複');
for (const q of qs) {
  assert(q.stem && q.topic && q.why && q.tip, `第 ${q.id} 題欄位缺漏`);
  assert(q.options.length === 4 && q.notes.length === 4, `第 ${q.id} 題選項數錯誤`);
  assert(q.answer >= 0 && q.answer < 4, `第 ${q.id} 題答案錯誤`);
  q.notes.forEach((n, i) => assert(i === q.answer || n, `第 ${q.id} 題缺少選項說明`));
}
const picked = Quiz.pick(qs, 10, 'all', {});
assert.strictEqual(new Set(picked.map(q => q.id)).size, 10, '抽題重複');
assert.deepStrictEqual(Quiz.pick(qs, 50, 'wrong', { 3: { seen: 1, wrong: true } }).map(q => q.id), [3]);
const items = qs.map(q => ({ q }));
assert.strictEqual(Quiz.grade(items, qs.map(q => q.answer)).score, 100);
assert.strictEqual(Quiz.grade(items, qs.map(() => null)).score, 0);
console.log(`OK：${qs.length} 題通過檢查`);
