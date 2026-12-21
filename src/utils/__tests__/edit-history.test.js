import assert from 'node:assert/strict';
import test from 'node:test';
import { createHistory, rememberType } from '../edit-history.js';

const draft = (name, original = '') => ({ data: { name, arrows: [2, 8] }, original });

test('连续输入合并，停顿或换字段后可单独撤销', () => {
  const history = createHistory(draft(''));
  const field = {};
  history.record(draft('雾'), field, 10);
  history.record(draft('雾港'), field, 400);
  history.record(draft('雾港灯'), field, 1000);
  history.record(draft('雾港灯塔'), {}, 1001);
  assert.equal(history.move(false).data.name, '雾港灯');
  assert.equal(history.move(false).data.name, '雾港');
  assert.equal(history.move(false).data.name, '');
  assert.equal(history.canUndo, false);
  assert.equal(history.move(true).data.name, '雾港');
  history.record(draft('雾港', 'artwork'));
  assert.equal(history.canRedo, false);
  assert.equal(history.move(false).original, '');
});

test('仅切卡不占用历史，撤销批量操作时保留之前的选卡', () => {
  const set = (active, names) => ({ active, title: '测试', entries: names.map(name => draft(name)) });
  const history = createHistory(set(0, ['A', 'B']));
  assert.equal(history.record(set(1, ['A', 'B'])), false);
  assert.equal(history.canUndo, false);
  history.record(set(0, ['B', 'A']));
  assert.deepEqual(history.move(false), set(1, ['A', 'B']));
  assert.deepEqual(history.move(true), set(0, ['B', 'A']));
});

test('只保留指定步数，回退到底不改变重做顺序', () => {
  const history = createHistory(draft('A'), 2);
  for (const name of ['B', 'C', 'D']) history.record(draft(name));
  assert.equal(history.move(false).data.name, 'C');
  assert.equal(history.move(false).data.name, 'B');
  assert.equal(history.move(false), undefined);
  assert.equal(history.move(true).data.name, 'C');
  assert.equal(history.move(true).data.name, 'D');
});

test('魔法与陷阱各自记忆子类和罕贵度，不把卡名或图像带入其他类型', () => {
  const magic = { type: 'spell', name: '自定义', icon: 'quick-play', rare: 'sr', image: 'data:' };
  const trap = { type: 'trap', icon: 'counter', rare: 'ur' };
  const first = rememberType(magic, {}, 'trap');
  assert.equal(first.target, undefined);
  const second = rememberType(trap, first.choices, 'spell');
  assert.deepEqual(second.target, { icon: 'quick-play', rare: 'sr' });
  assert.equal(first.choices.trap, undefined);
  assert.deepEqual(rememberType(magic, second.choices, 'trap').target, { icon: 'counter', rare: 'ur' });
});
