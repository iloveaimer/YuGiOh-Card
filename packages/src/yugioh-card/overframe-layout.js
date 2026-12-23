const width = 1394;

// 画笔坐标和直径以插画宽度为单位，移动、缩放后仍跟随原图。
export function overframeRect(settings, pendulum) {
  const { ratio, zoom, x, y, src } = settings;
  const side = pendulum ? 1205 : 1054;
  const w = src ? width * zoom : Math.max(side, side * ratio, width * zoom);
  const h = w / ratio;
  const left = (width - w) / 2 + x;
  const top = 760 - h / 2 + y;
  if (src) return { x: left, y: top, width: w, height: h };
  // 使用原卡图时，不允许移动到内框露白。
  const ax = pendulum ? 94 : 170;
  const ay = pendulum ? 364 : 375;
  return {
    x: Math.min(ax, Math.max(ax + side - w, left)),
    y: Math.min(ay, Math.max(ay + side - h, top)),
    width: w, height: h,
  };
}
