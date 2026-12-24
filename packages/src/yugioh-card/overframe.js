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

// 从插画内框外侧逐渐露出底卡，避免全幅插画中间出现硬边方框。
function blendArtwork(ctx, pendulum) {
  const fade = (gradient, length, stops) => {
    stops.forEach((position, index) => gradient.addColorStop(position / length,
      index === 0 || index === 3 ? 'transparent' : '#fff'));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };
  const side = pendulum ? 70 : 133;
  ctx.save();
  fade(ctx.createLinearGradient(0, 0, width, 0), width, [edgeWidth, side, width - side, width - edgeWidth]);
  ctx.globalCompositeOperation = 'destination-in';
  fade(ctx.createLinearGradient(0, 0, 0, height), height,
    pendulum ? [210, 338, 1264, 1277] : [210, 338, 1469, 1505]);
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

function paintMask(ctx, settings, rect, pendulum, radius, guide, hasEdge) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  // 整幅插画仍能透出底卡的颜色与原画框。涂出的轮廓始终使用原图的透明度。
  if (settings.full) {
    if (settings.softFrame && !settings.src) blendArtwork(ctx, pendulum);
    // 替换外沿时，背景止于外沿内侧。透明前景和手绘选区仍可越过外沿。
    const inset = hasEdge && !settings.src ? edgeWidth : 0;
    ctx.globalAlpha = 1 - (settings.frameOpacity ?? 0);
    ctx.fillRect(inset, inset, width - 2 * inset, height - 2 * inset);
    ctx.globalAlpha = 1;
    fillTextPanels(ctx, pendulum);
  }
  const fillArtwork = () => {
    if (pendulum) ctx.fillRect(94, 364, 1205, 900);
    else ctx.fillRect(170, 375, 1054, 1054);
  };
  // 透明前景也从内框开始显示；允许擦掉前景的一部分，露出独立的背景。
  if (settings.src) fillArtwork();
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const { points, size, erase, polygon } of settings.strokes) {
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
  if (radius) {
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, 24);
    ctx.fill();
  }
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
    this.art.set(rect);
    if (this.art.fill?.url !== url) this.art.fill = { type: 'image', url, mode: 'stretch' };
    paintMask(this.stencil.context, settings, rect, pendulum, data.radius, guide, hasEdge);
    this.stencil.paint();
  }
}
