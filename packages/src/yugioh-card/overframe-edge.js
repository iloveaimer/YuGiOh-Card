// 预览色条与导出使用同一组颜色。原框沿用模板底图，不额外叠色。
export const edgeStyles = ['original', 'prism', 'rainbow', 'pearl', 'silver'];
export const edgeWidth = 49;

const prism = {
  normal: ['#ab702f', '#ffe997', '#fffbe2', '#ebb45a', '#fff1aa', '#f5c777', '#ae682b'],
  effect: ['#87311b', '#ffab61', '#fff1be', '#e07142', '#ffc487', '#f28447', '#87351c'],
  fusion: ['#572b95', '#c5a0fa', '#fce6ff', '#ad66da', '#efb9ff', '#9176de', '#552483'],
  ritual: ['#263f8d', '#8fcafa', '#d5faff', '#5685da', '#b4e4fa', '#668bea', '#233878'],
  synchro: ['#8d99bc', '#edf5ff', '#fff', '#c6bebd', '#fff9de', '#e1e9f8', '#9fabc3'],
  xyz: ['#171427', '#444867', '#9794bc', '#272740', '#706580', '#373651', '#101323'],
  link: ['#092867', '#1669e3', '#80eaff', '#2852c6', '#4abafd', '#1857b3', '#0e184e'],
  spell: ['#075958', '#40ccae', '#c1ffe9', '#18aa9c', '#98ebc9', '#3ac9bb', '#015655'],
  trap: ['#8b245f', '#ec6aad', '#ffd0f7', '#c23985', '#ff99d9', '#f071b3', '#761c58'],
};
const finishes = {
  rainbow: ['#f49da5', '#f6ca66', '#c6ef83', '#70efda', '#63c5ff', '#b694ff', '#fc90cb', '#ffbd7d'],
  pearl: ['#e7c8ef', '#fff1d8', '#ccf9f6', '#cbdafa', '#ffe0ee', '#fff5bb', '#c5f5ea', '#ecd5ff'],
  silver: ['#485578', '#c8d3e3', '#f8fbff', '#7a89a5', '#eff8ff', '#a8b8cb', '#3c465c'],
};

export function edgeColors(data, style) {
  if (style === 'prism') {
    const kind = data.type === 'pendulum' ? data.pendulumType?.split('-')[0]
      : data.type === 'monster' ? data.cardType : data.type;
    const colors = Object.hasOwn(prism, kind) ? prism[kind] : finishes.silver;
    return data.type === 'pendulum' ? [...colors.slice(0, 4), ...prism.spell.slice(3)] : colors;
  }
  return Object.hasOwn(finishes, style) ? finishes[style] : null;
}

// 只绘制外圈。斜向反光和细纹独立于底色，避免把插图、效果框和字也染色。
export function paintEdge(ctx, width, height, rounded, colors) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.rect(edgeWidth, edgeWidth, width - 2 * edgeWidth, height - 2 * edgeWidth);
  ctx.clip('evenodd');
  const fill = (gradient, stops) => {
    stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };
  fill(ctx.createLinearGradient(0, 0, width, height), colors);
  fill(ctx.createLinearGradient(width, 0, 0, height), [
    '#1a164f40', '#ffffff94', '#ffffff00', '#2a225233', '#ffffffb0', '#ffffff00',
    '#18164026', '#ffffff85', '#ffffff00', '#ffffff66', '#26254c45',
  ]);
  // 细密的箔纹沿外圈排布，固定间距使预览、单卡和套卡导出可重复。
  ctx.fillStyle = '#ffffff23';
  for (let x = 0; x < width; x += 8) {
    ctx.fillRect(x, 0, 2, edgeWidth);
    ctx.fillRect(x, height - edgeWidth, 2, edgeWidth);
  }
  for (let y = edgeWidth; y < height - edgeWidth; y += 8) {
    ctx.fillRect(0, y, edgeWidth, 2);
    ctx.fillRect(width - edgeWidth, y, edgeWidth, 2);
  }
  for (const [inset, color] of [[3, '#ffffff9c'], [45, '#ffffffaf'], [48, '#231b4099']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(inset, inset, width - inset * 2, height - inset * 2, rounded ? Math.max(0, 24 - inset) : 0);
    ctx.stroke();
  }
  ctx.restore();
  // 多层渐变只裁一次圆角，避免每个半透明图层各自抗锯齿。
  if (rounded) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, 24);
    ctx.fill();
    ctx.restore();
  }
}
