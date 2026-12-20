import { clampExportRatio } from './export-size.js';

export const cardFileName = (name, fallback = '卡片') =>
  (name || fallback).replace(/[\\/:*?"<>|]/g, '-');

// 单卡和批量导出均用独立画布。导出倍率以原卡尺寸为基准，不受预览缩放和屏幕像素比影响。
export async function exportCardPng(Card, resourcePath, data, scale, fileName = cardFileName(data.name)) {
  const card = new Card({
    view: document.createElement('div'),
    resourcePath,
    data: { ...data, scale: 1 },
  });
  try {
    await card.fontReady;
    const { ratio, downscaled } = clampExportRatio(card.cardWidth, card.cardHeight, scale, 1);
    const result = await card.leafer.export(`${fileName}.png`, {
      screenshot: true,
      scale: ratio * card.leafer.pixelRatio,
      pixelRatio: 1,
    });
    // Leafer 也可能通过已兑现的 Promise 返回失败标记。
    if (result.error || !result.data) throw result.error || new Error('PNG export failed');
    return downscaled;
  } finally {
    card.leafer.destroy();
  }
}
