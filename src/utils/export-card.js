import { clampExportRatio } from './export-size.js';

export const cardFileName = (name, fallback = '卡片') =>
  (name || fallback).replace(/[\\/:*?"<>|]/g, '-');

// 单卡和批量导出均用独立画布。导出倍率以原卡尺寸为基准，不受预览缩放和屏幕像素比影响。
async function renderCard(Card, resourcePath, data, scale, target) {
  // 损坏的前景图不能被静默略过，否则整套导出仍会显示成功。
  if (data.overframe?.enabled && data.overframe.src) {
    const foreground = new Image();
    foreground.src = data.overframe.src;
    await foreground.decode();
  }
  const card = new Card({
    view: document.createElement('div'),
    resourcePath,
    data: { ...data, scale: 1 },
  });
  try {
    await card.fontReady;
    const { ratio, downscaled } = clampExportRatio(card.cardWidth, card.cardHeight, scale, 1);
    const result = await card.leafer.export(target, {
      screenshot: true,
      scale: ratio * card.leafer.pixelRatio,
      pixelRatio: 1,
      // 文件名会触发 Leafer 的自动下载，裸格式名则返回 Blob 供打包或打印。
      blob: !target.includes('.'),
      ...(target === 'jpg' && { fill: '#fff', quality: 0.95 }),
    });
    // Leafer 也可能通过已兑现的 Promise 返回失败标记。
    if (result.error || !result.data) throw result.error || new Error('Card export failed');
    return { image: result.data, downscaled };
  } finally {
    card.leafer.destroy();
  }
}

export async function exportCardPng(Card, resourcePath, data, scale, fileName = cardFileName(data.name)) {
  const result = await renderCard(Card, resourcePath, data, scale, `${fileName}.png`);
  return result.downscaled;
}

export async function renderCardPreview(Card, resourcePath, data) {
  const result = await renderCard(Card, resourcePath, data, 0.16, 'jpg');
  return result.image;
}

export async function exportSetOutput(options, { Card, resourcePath, cards, title, scale, customFonts, onProgress }) {
  if (!cards.length) throw new Error('Empty card set');
  // 从点击时的快照逐张绘制，后续编辑不影响正在生成的文件。
  const snapshot = cards.map(data => ({ ...data, arrowList: [...(data.arrowList || [])], customFonts }));
  const zip = options.format === 'zip';
  let downscaled = false;
  const { outputCards } = await import('./set-output.js');
  async function* images() {
    for (const [index, data] of snapshot.entries()) {
      const result = await renderCard(Card, resourcePath, data, zip ? scale : 1, zip ? 'png' : 'jpg');
      downscaled ||= result.downscaled;
      yield { image: result.image, name: cardFileName(data.name, 'card'), index };
      onProgress?.(index + 1, snapshot.length);
    }
  }
  await outputCards(options, images(), cardFileName(title, 'cards'));
  return downscaled;
}
