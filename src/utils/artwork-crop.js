// 预览与导出共用原图像素坐标。限制中心点，保证拖到边缘或缩小时不露出空白。
export function artworkCrop(image, aspect, zoom = 1, center = {}) {
  const { naturalWidth: w, naturalHeight: h } = image;
  const width = Math.min(w, h * aspect) / zoom;
  const height = Math.min(h, w / aspect) / zoom;
  const x = Math.max(0, Math.min(w - width, (center.cx ?? w / 2) - width / 2));
  const y = Math.max(0, Math.min(h - height, (center.cy ?? h / 2) - height / 2));
  const scale = Math.min(1, 1200 / Math.max(width, height));
  return {
    x, y, width, height, zoom,
    cx: x + width / 2,
    cy: y + height / 2,
    outputWidth: Math.max(1, Math.round(width * scale)),
    outputHeight: Math.max(1, Math.round(height * scale)),
  };
}
