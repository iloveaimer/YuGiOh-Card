// 保留轻量图片原始数据。大图解码后缩小，限制 JSON 和草稿占用。
export async function readImage(file, limit = 1600) {
  if (!file.type.startsWith('image/')) throw new TypeError('Expected an image');
  const src = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    if (!longest) throw new TypeError('Invalid image size');
    if (file.size <= 400 * 1024 && longest <= 2400) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
    const scale = Math.min(1, limit / longest);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.95);
  } finally {
    URL.revokeObjectURL(src);
  }
}
