import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectCardSet, renameInSet } from '../card-set.js';

test('套卡按出现顺序逐条校对正文、灵摆效果及自身引用', () => {
  const cards = [
    { name: '灯塔', description: '「灯塔」「灯塔」和「雾港」', pendulumDescription: '「帆船」' },
    { name: '帆船', description: '从卡组将「灯塔」加入手卡。' },
    { name: '帆船', description: null },
  ];
  assert.deepEqual(inspectCardSet(cards), {
    references: [
      { index: 0, field: 'description', name: '灯塔', status: 'matched', offset: 0 },
      { index: 0, field: 'description', name: '灯塔', status: 'matched', offset: 4 },
      { index: 0, field: 'description', name: '雾港', status: 'missing', offset: 9 },
      { index: 0, field: 'pendulumDescription', name: '帆船', status: 'ambiguous', offset: 0 },
      { index: 1, field: 'description', name: '灯塔', status: 'matched', offset: 4 },
    ],
    duplicateNames: ['帆船'],
    duplicateCodes: [],
  });
});

test('重名与重复卡号去除首尾空白，忽略未填写的字段，每个值只列一次', () => {
  const cards = [
    { name: ' 灯塔', package: 'MST-001 ' },
    { name: '灯塔　', package: ' MST-001' },
    { name: '灯塔', package: 'MST-001' },
    { name: '　', package: '' },
    { name: '', package: ' ' },
    {},
  ];
  assert.deepEqual(inspectCardSet(cards), { references: [], duplicateNames: ['灯塔'], duplicateCodes: ['MST-001'] });
  assert.deepEqual(inspectCardSet([]), { references: [], duplicateNames: [], duplicateCodes: [] });
});

test('仅识别单行、非嵌套、完整的引号对，保留英文卡名内部空格', () => {
  const invalid = '「」「　」「外「Dark Magician」层」「Dark\r\nMagician」「Dark Magician 」「未闭合\n」';
  const cards = [{ name: 'Dark Magician', description: invalid + '「Dark Magician」' }];
  assert.deepEqual(inspectCardSet(cards).references, [
    { index: 0, field: 'description', name: 'Dark Magician', status: 'matched', offset: invalid.length },
  ]);
  assert.equal(renameInSet(cards, 0, 'Black Mage')[0].description, invalid + '「Black Mage」');
});

test('联动改名精确替换多处、自身和灵摆引用，特殊字符按字面处理且原卡不变', () => {
  const cards = Object.freeze([
    Object.freeze({ name: 'A.*', description: '「A.*」与「A.*」', image: '「A.*」' }),
    Object.freeze({ name: 'B', description: 'A.*「A.*龙」「AA」「A.*」', pendulumDescription: '「A.*」' }),
  ]);
  const renamed = renameInSet(cards, 0, ' $&$1$$ ');
  assert.deepEqual(renamed, [
    { name: '$&$1$$', description: '「$&$1$$」与「$&$1$$」', image: '「A.*」' },
    { name: 'B', description: 'A.*「A.*龙」「AA」「$&$1$$」', pendulumDescription: '「$&$1$$」' },
  ]);
  assert.equal(cards[0].name, 'A.*');
  assert.equal(cards[1].pendulumDescription, '「A.*」');
});

test('关闭联动时保留原文，校对可找回漏改的引用', () => {
  const cards = [{ name: '灯塔' }, { name: '帆船', description: '「灯塔」' }];
  const renamed = renameInSet(cards, 0, '航标', false);
  assert.equal(renamed[1].description, '「灯塔」');
  assert.equal(inspectCardSet(renamed).references[0].status, 'missing');
  assert.notEqual(renameInSet(cards, 0, '灯塔'), cards);
});

test('禁止无效新名、重名及有歧义的联动改名，允许独立修改重名卡', () => {
  const cards = [{ name: '灯塔' }, { name: ' 灯塔 ', description: '「灯塔」' }, { name: '帆船' }];
  for (const name of [undefined, 1, '', '　', '「名称', '名称」', '名\n称', '名\r称']) {
    assert.throws(() => renameInSet(cards, 2, name), { message: 'invalidName' });
  }
  assert.throws(() => renameInSet(cards, -1, '航标'), { message: 'invalidName' });
  assert.throws(() => renameInSet(cards, 2, ' 灯塔 ', false), { message: 'duplicateName' });
  assert.throws(() => renameInSet(cards, 0, '航标'), { message: 'ambiguousName' });
  const renamed = renameInSet(cards, 0, '航标', false);
  assert.equal(renamed[0].name, '航标');
  assert.equal(inspectCardSet(renamed).references[0].status, 'matched');
});
