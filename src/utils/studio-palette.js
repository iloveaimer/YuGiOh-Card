export const defaultAccent = '#1677ff';

export function validAccent(value) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

const channels = hex => hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
const toHex = rgb => '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');

function blend(a, b, fraction) {
  const end = channels(b);
  return toHex(channels(a).map((v, i) => v + (end[i] - v) * fraction));
}

function luminance(hex) {
  const [r, g, b] = channels(hex).map(v => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

export function contrast(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// 仅调节实际用于文字和实心按钮的色阶，设置中始终保留用户选择的原色。
function readable(color, background, end, ratio) {
  if (contrast(color, background) >= ratio) return color;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    if (contrast(blend(color, end, mid), background) >= ratio) hi = mid;
    else lo = mid;
  }
  return blend(color, end, hi);
}

export function studioPalette(accent, dark) {
  const source = validAccent(accent) ? accent : defaultAccent;
  const panel = dark ? '#1b222e' : '#ffffff';
  const ink = dark ? '#ffffff' : '#000000';
  const primary = readable(source, panel, ink, 3);
  const pale = blend(primary, panel, 0.8);
  const action = readable(primary, '#ffffff', '#000000', 4.5);
  return {
    '--el-color-primary': primary,
    '--el-color-primary-dark-2': readable(primary, pale, ink, 4.5),
    '--el-color-primary-light-3': blend(primary, panel, 0.3),
    '--el-color-primary-light-5': blend(primary, panel, 0.5),
    '--el-color-primary-light-7': blend(primary, panel, 0.7),
    '--el-color-primary-light-8': pale,
    '--el-color-primary-light-9': blend(primary, panel, 0.9),
    '--action-blue': action,
    '--action-hover': blend(action, '#000000', 0.12),
  };
}
