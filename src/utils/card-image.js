// 卡图候选链：只使用裁切好的插画，完整卡面会让卡框里再套一张卡。
// ygotoken 按 cid 索引，1200×1200 无边框插画，收录停在 cid 约 18000；
// ygoprodeck 的 cards_cropped 按卡密索引，624×624 裁切插画，覆盖最新卡。
//
// 两者直连都不带 Access-Control-Allow-Origin，图片能显示但画不进 canvas，
// 导出会因画布污染失败，因此统一经 weserv 转发。

const WESERV = 'https://images.weserv.nl/?url=';
const YGOTOKEN_HOST = 'www.ygotoken.com/images/webp';
const YGOPRODECK_CROPPED = 'images.ygoprodeck.com/images/cards_cropped';

// ygotoken 未收录新卡是稳定状态，同一会话内不必重复探测。
// 只记 ygotoken 的失败；ygoprodeck 作为兜底，失败可能只是网络抖动，下次仍要重试。
const missingArtwork = new Set();

export function clearMissingArtworkCache() {
  missingArtwork.clear();
}

// 3.0.0 及更早版本在桌面端把 ygotoken 直连地址写进了草稿和套卡文件。
// 恢复时换成 weserv，否则图片能显示却画不进 canvas，导出会失败。
export function normalizeImageUrl(url) {
  if (typeof url !== 'string') return url;
  const artwork = url.match(/^https?:\/\/www\.ygotoken\.com\/images\/webp\/(\d+)\.webp$/);
  return artwork ? `${WESERV}${YGOTOKEN_HOST}/${artwork[1]}.webp` : url;
}

export function buildCardImageCandidates({ cid, password, dev = false } = {}) {
  const list = [];
  if (cid && !missingArtwork.has(String(cid))) {
    // 开发环境走 Vite 代理，避免跨域
    list.push(dev ? `/ygotoken-img/webp/${cid}.webp` : `${WESERV}${YGOTOKEN_HOST}/${cid}.webp`);
  }
  if (password) {
    list.push(`${WESERV}${YGOPRODECK_CROPPED}/${password}.jpg`);
  }
  return list;
}

// 异画：ygotoken 把同一张卡的不同插画放在 altered 目录，编号从 1 起，0 表示原版。
export function buildArtworkUrl(cid, index = 0, dev = false) {
  if (!cid) return '';
  if (!index) {
    return dev ? `/ygotoken-img/webp/${cid}.webp` : `${WESERV}${YGOTOKEN_HOST}/${cid}.webp`;
  }
  return `${WESERV}www.ygotoken.com/images/altered/webp/${cid}-${index}.webp`;
}

// 依次探测候选地址，返回第一个可用的；probe 由调用方注入，便于测试。
export async function resolveCardImage(candidates, probe, signal) {
  for (const url of candidates) {
    if (signal?.aborted) return '';
    if (await probe(url, signal)) return url;
    // ygotoken 地址以 /webp/{cid}.webp 结尾，据此记录缺失的 cid
    const artwork = url.match(/\/webp\/(\d+)\.(?:webp|jpg)$/);
    if (artwork) missingArtwork.add(artwork[1]);
  }
  return '';
}
