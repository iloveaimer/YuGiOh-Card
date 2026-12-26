import { Canvas, Group, Rect } from 'leafer-unified';
import { overframeRect } from './overframe-layout.js';
import { edgeWidth, paintEdge } from './overframe-edge.js';

const width = 1394;
const height = 2031;

// 边框与插画分层。拖动和画笔只重画遮罩，外沿仅在换色或切换圆角时重绘。
export class OverframeEdge extends Canvas {
  constructor() {
    super({ width, height, pixelRatio: 1, zIndex: 19 });
  }

  renderEdge(colors, rounded) {
    const key = colors.join('') + rounded;
    if (this.paintKey === key) return;
    paintEdge(this.context, width, height, rounded, colors);
    this.paint();
    this.paintKey = key;
  }
}

function fade(ctx, horizontal, stops) {
  const length = horizontal ? width : height;
  const gradient = ctx.createLinearGradient(0, 0, horizontal ? width : 0, horizontal ? 0 : height);
  stops.forEach((position, index) => gradient.addColorStop(position / length,
    index === 0 || index === 3 ? 'transparent' : '#fff'));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

// 局部和全幅共用内框渐变。先铺底，再画选区，让角、翼尖等轮廓保持清晰。
function blendArtwork(ctx, pendulum, opacity) {
  const side = pendulum ? 70 : 133;
  ctx.save();
  ctx.globalAlpha = opacity;
  fade(ctx, true, [edgeWidth, side, width - side, width - edgeWidth]);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-in';
  fade(ctx, false, pendulum ? [210, 338, 1264, 1277] : [210, 338, 1469, 1505]);
  ctx.restore();
}

// 方图或横图缩小、偏移后，沿图像实际边缘收淡，避免露出整条直切边。
// 渐变只占用插画窗以外的空间，不能吃掉原画或用户手绘的轮廓。
function fadeExposedEdges(ctx, rect, pendulum, inset) {
  const left = Math.max(0, rect.x);
  const right = Math.min(width, rect.x + rect.width);
  const top = Math.max(0, rect.y);
  const bottom = Math.min(height, rect.y + rect.height);
  const side = pendulum ? 94 : 170;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  if (left > inset || right < width - inset) {
    fade(ctx, true, [left, left > inset ? side : left, right < width - inset ? width - side : right, right]);
  }
  if (top > inset || bottom < height - inset) {
    fade(ctx, false, [
      top, top > inset ? Math.min(top + 180, pendulum ? 364 : 375) : top,
      bottom < height - inset ? Math.max(bottom - 220, pendulum ? 1264 : 1429) : bottom, bottom,
    ]);
  }
  ctx.restore();
}

// 全幅铺底和效果栏透明度使用相同的内沿，避免卡框透明度叠加到灵摆上栏。
function fillTextPanels(ctx, pendulum) {
  if (pendulum) ctx.fillRect(207, 1277, 979, 228);
  ctx.fillRect(95, 1518, 1204, 393);
}

function protectPanelFrames(ctx, pendulum) {
  // 角钉跨过金属线，普通卡和灵摆卡的上角钉高度不同。
  const corners = y => {
    ctx.clearRect(78, y, 31, 31);
    ctx.clearRect(1283, y, 32, 31);
  };
  if (pendulum) {
    ctx.clearRect(80, 1264, 1234, 13);
    ctx.clearRect(80, 1277, 127, 228);
    ctx.clearRect(1186, 1277, 128, 228);
    corners(1255);
  }
  ctx.clearRect(80, 1505, 1234, 13);
  ctx.clearRect(80, 1518, 15, 393);
  ctx.clearRect(1299, 1518, 15, 393);
  ctx.clearRect(80, 1911, 1234, 15);
  corners(pendulum ? 1497 : 1502);
  corners(1897);
}

function paintStrokes(ctx, strokes, rect) {
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const { points, size, erase, polygon } of strokes) {
    ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
    ctx.beginPath();
    const x = rect.x + points[0] * rect.width;
    const y = rect.y + points[1] * rect.width;
    ctx.moveTo(x, y);
    for (let i = 2; i < points.length; i += 2) {
      ctx.lineTo(rect.x + points[i] * rect.width, rect.y + points[i + 1] * rect.width);
    }
    if (polygon) {
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.lineWidth = size * rect.width;
      if (points.length === 2) ctx.lineTo(x + 0.01, y);
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

function clipCorners(ctx, radius) {
  if (!radius) return;
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(0, 0, width, height, 24);
  ctx.fill();
}

// 合并全部选区后再投一次阴影，避免交叠的笔迹各自产生接缝。
function paintRelief(ctx, selection, strokes, rect, pendulum, radius) {
  // 借用即将重绘的蒙版，剪掉画到图像范围外的笔迹。
  selection.clearRect(0, 0, width, height);
  selection.save();
  selection.beginPath();
  selection.rect(rect.x, rect.y, rect.width, rect.height);
  selection.clip();
  selection.fillStyle = selection.strokeStyle = '#fff';
  paintStrokes(selection, strokes, rect);
  selection.restore();
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.shadowColor = 'rgba(18, 14, 37, 0.7)';
  ctx.shadowBlur = 15;
  ctx.shadowOffsetY = 7;
  ctx.drawImage(selection.canvas, 0, 0);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.drawImage(selection.canvas, 0, 0);
  ctx.clearRect(0, pendulum ? 1264 : 1505, width, height);
  clipCorners(ctx, radius);
  ctx.restore();
}

function paintMask(ctx, settings, rect, pendulum, radius, guide, hasEdge) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  // 整幅插画仍能透出底卡的颜色与原画框。涂出的轮廓始终使用原图的透明度。
  const soft = settings.softFrame && !settings.src;
  // 局部出框可留一点原画框，全幅则将画框完全融入背景。
  if (soft) blendArtwork(ctx, pendulum, settings.full ? 1 : 1 - (settings.frameOpacity ?? 0));
  // 替换外沿时，背景止于外沿内侧。透明前景和手绘选区仍可越过外沿。
  const inset = hasEdge && !settings.src ? edgeWidth : 0;
  if (settings.full) {
    ctx.globalAlpha = 1 - (settings.frameOpacity ?? 0);
    ctx.fillRect(inset, inset, width - 2 * inset, height - 2 * inset);
    ctx.globalAlpha = 1;
    fillTextPanels(ctx, pendulum);
  }
  if (soft) fadeExposedEdges(ctx, rect, pendulum, inset);
  const fillArtwork = () => {
    if (pendulum) ctx.fillRect(94, 364, 1205, 900);
    else ctx.fillRect(170, 375, 1054, 1054);
  };
  // 透明前景也从内框开始显示；允许擦掉前景的一部分，露出独立的背景。
  if (settings.src) fillArtwork();
  paintStrokes(ctx, settings.strokes, rect);
  if (!settings.src) fillArtwork();
  if (guide) {
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }
  protectPanelFrames(ctx, pendulum);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = settings.opacity;
  fillTextPanels(ctx, pendulum);
  ctx.globalAlpha = 1;
  clipCorners(ctx, radius);
  ctx.restore();
}

// 画框之上、文字和标记之下。蒙版只控制插画，不会清掉底卡或改变文字透明度。
export class OverframeLayer extends Group {
  constructor() {
    super({ zIndex: 21 });
    this.stencil = new Canvas({ width, height, pixelRatio: 1, mask: 'pixel' });
    this.art = new Rect();
    this.add(this.stencil);
    this.add(this.art);
  }

  renderArt(data, guide, hasEdge) {
    const settings = data.overframe;
    const pendulum = data.type === 'pendulum';
    const rect = overframeRect(settings, pendulum);
    const url = settings.src || data.image;
    const lift = !guide && settings.softFrame && !settings.src && settings.strokes.some(s => !s.erase);
    if (lift && !this.relief) {
      this.relief = new Canvas({ width, height, pixelRatio: 1 });
      this.addAt(this.relief, 0);
    }
    if (this.relief) this.relief.visible = !!lift;
    if (lift) {
      paintRelief(this.relief.context, this.stencil.context, settings.strokes, rect, pendulum, data.radius);
      this.relief.paint();
    }
    this.art.set(rect);
    if (this.art.fill?.url !== url) this.art.fill = { type: 'image', url, mode: 'stretch' };
    paintMask(this.stencil.context, settings, rect, pendulum, data.radius, guide, hasEdge);
    this.stencil.paint();
  }
}
