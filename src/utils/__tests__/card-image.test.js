import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildArtworkUrl,
  buildCardImageCandidates,
  clearMissingArtworkCache,
  normalizeImageUrl,
  resolveCardImage,
} from '../card-image.js';

test.beforeEach(() => clearMissingArtworkCache());

test('候选为 ygotoken 插画与 ygoprodeck 裁切图，均经 weserv 转发', () => {
  const list = buildCardImageCandidates({ cid: 4007, password: '89631139' });
  assert.deepEqual(list, [
    'https://images.weserv.nl/?url=www.ygotoken.com/images/webp/4007.webp',
    'https://images.weserv.nl/?url=images.ygoprodeck.com/images/cards_cropped/89631139.jpg',
  ]);
});

test('不使用会套卡的完整卡面', () => {
  const list = buildCardImageCandidates({ cid: 4007, password: '89631139' });
  assert.ok(list.every(url => !/ygoimg|images\/cards\//.test(url)));
});

test('开发环境的 ygotoken 走本地代理，裁切图仍经 weserv', () => {
  const list = buildCardImageCandidates({ cid: 4007, password: '89631139', dev: true });
  assert.equal(list[0], '/ygotoken-img/webp/4007.webp');
  assert.match(list[1], /^https:\/\/images\.weserv\.nl.*cards_cropped/);
});

test('没有 cid 时只用裁切图', () => {
  const list = buildCardImageCandidates({ password: '95506252' });
  assert.deepEqual(list, [
    'https://images.weserv.nl/?url=images.ygoprodeck.com/images/cards_cropped/95506252.jpg',
  ]);
});

test('备用源按数值 ID 定位图片，去掉卡密前导零', () => {
  const [url] = buildCardImageCandidates({ password: '02606417' });
  assert.match(url, /cards_cropped\/2606417\.jpg$/);
});

test('超时和取消不写入缺图缓存，取消后不接受迟到的成功结果', async () => {
  const card = { cid: 4007, password: '89631139' };
  const list = buildCardImageCandidates(card);
  assert.equal(await resolveCardImage(list, async url => url === list[0] ? null : true), list[1]);
  assert.deepEqual(buildCardImageCandidates(card), list);
  for (const result of [true, false]) {
    const controller = new AbortController();
    const url = await resolveCardImage(list, async () => {
      controller.abort();
      return result;
    }, controller.signal);
    assert.equal(url, '');
    assert.deepEqual(buildCardImageCandidates(card), list);
  }
});

test('首个可用地址命中即返回，不探测后续', async () => {
  const tried = [];
  const probe = async url => { tried.push(url); return url.includes('cards_cropped'); };
  const list = buildCardImageCandidates({ cid: 24079, password: '26114830' });
  const url = await resolveCardImage(list, probe);
  assert.match(url, /cards_cropped/);
  assert.equal(tried.length, 2);
});

test('全部不可用时返回空串', async () => {
  const list = buildCardImageCandidates({ cid: 24079, password: '26114830' });
  assert.equal(await resolveCardImage(list, async () => false), '');
});

test('中止后不再探测剩余地址', async () => {
  const controller = new AbortController();
  const tried = [];
  const probe = async url => { tried.push(url); controller.abort(); return false; };
  const list = buildCardImageCandidates({ cid: 24079, password: '26114830' });
  assert.equal(await resolveCardImage(list, probe, controller.signal), '');
  assert.equal(tried.length, 1);
});

test('ygotoken 探测失败后，同一 cid 不再进入候选', async () => {
  const first = buildCardImageCandidates({ cid: 22501, password: '95506252' });
  await resolveCardImage(first, async url => !url.includes('ygotoken'));
  const second = buildCardImageCandidates({ cid: 22501, password: '95506252' });
  assert.deepEqual(second, [
    'https://images.weserv.nl/?url=images.ygoprodeck.com/images/cards_cropped/95506252.jpg',
  ]);
});

test('残缺缓存只影响对应 cid，其他卡仍先试 ygotoken', async () => {
  await resolveCardImage(
    buildCardImageCandidates({ cid: 22501, password: '95506252' }),
    async url => !url.includes('ygotoken'),
  );
  const other = buildCardImageCandidates({ cid: 4007, password: '89631139' });
  assert.match(other[0], /ygotoken/);
});

test('裁切图失败不写入缓存，下次仍会重试', async () => {
  const only = buildCardImageCandidates({ password: '95506252' });
  assert.equal(only.length, 1);
  await resolveCardImage(only, async () => false);
  assert.equal(buildCardImageCandidates({ password: '95506252' }).length, 1);
});

test('异画地址走 altered 目录，0 号仍是原版', () => {
  assert.equal(
    buildArtworkUrl(4007, 0),
    'https://images.weserv.nl/?url=www.ygotoken.com/images/webp/4007.webp',
  );
  assert.equal(
    buildArtworkUrl(4007, 3),
    'https://images.weserv.nl/?url=www.ygotoken.com/images/altered/webp/4007-3.webp',
  );
  assert.equal(buildArtworkUrl(0, 1), '');
});

test('旧版直连卡图地址在恢复时换成 weserv', () => {
  const weserv = 'https://images.weserv.nl/?url=www.ygotoken.com/images/webp/4007.webp';
  assert.equal(normalizeImageUrl('http://www.ygotoken.com/images/webp/4007.webp'), weserv);
  assert.equal(normalizeImageUrl('https://www.ygotoken.com/images/webp/4007.webp'), weserv);
  // 已是 weserv 或其他来源时保持原样
  assert.equal(normalizeImageUrl(weserv), weserv);
  const custom = 'https://example.com/a.png';
  assert.equal(normalizeImageUrl(custom), custom);
  assert.equal(normalizeImageUrl(''), '');
  assert.equal(normalizeImageUrl(undefined), undefined);
});

test('清空缓存后 ygotoken 重新进入候选', async () => {
  await resolveCardImage(
    buildCardImageCandidates({ cid: 22501, password: '95506252' }),
    async url => !url.includes('ygotoken'),
  );
  assert.equal(buildCardImageCandidates({ cid: 22501, password: '95506252' }).length, 1);
  clearMissingArtworkCache();
  assert.equal(buildCardImageCandidates({ cid: 22501, password: '95506252' }).length, 2);
});
