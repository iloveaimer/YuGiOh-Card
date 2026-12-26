import { edgeStyles } from '../../packages/src/yugioh-card/overframe-edge.js';
import { cardIcon } from './card-symbols.js';

const between = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const compositionFields = ['x', 'y', 'zoom', 'opacity', 'frameOpacity', 'softFrame', 'strokes'];

// 两种构图共用图源和卡边。笔迹完成后只会整笔添加或移除，拷贝列表即可隔离撤销操作。
export function overframeComposition(layer) {
  const { x, y, zoom, opacity, frameOpacity = 0, softFrame = false, strokes } = layer;
  return { x, y, zoom, opacity, frameOpacity, softFrame, strokes: [...strokes] };
}

function validComposition(layer) {
  if ((layer.softFrame != null && typeof layer.softFrame !== 'boolean') ||
      !between(layer.zoom, 0.1, 4) ||
      !between(layer.x, -6000, 6000) || !between(layer.y, -6000, 6000) ||
      (layer.frameOpacity != null && !between(layer.frameOpacity, 0, 1)) ||
      !between(layer.opacity, 0, 1) || !Array.isArray(layer.strokes)) return false;
  return layer.strokes.every(stroke => stroke && typeof stroke.erase === 'boolean' &&
    Array.isArray(stroke.points) && (stroke.polygon === true
      ? stroke.points.length >= 6 : stroke.polygon == null && between(stroke.size, 0.0001, 3)) &&
    stroke.points.length >= 2 && stroke.points.length % 2 === 0 &&
    stroke.points.every(n => between(n, -100, 100)));
}

function validOverframe(layer) {
  if (typeof layer.enabled !== 'boolean' || typeof layer.full !== 'boolean' ||
      (layer.edge != null && !edgeStyles.includes(layer.edge)) ||
      typeof layer.src !== 'string' || (layer.src && !/^data:image\/(?:png;base64,iVBORw0KGgo|webp;base64,UklGR)[a-zA-Z0-9+/]+={0,2}$/.test(layer.src)) ||
      !between(layer.ratio, 0.1, 10) || !validComposition(layer)) return false;
  const other = layer.alternate;
  return other == null || (typeof other === 'object' && !Array.isArray(other) &&
    Object.keys(other).every(key => compositionFields.includes(key)) && validComposition(other));
}

// 外部卡片数据的字段归一化。
//
// 其它制卡器导出的 JSON 字段名各不相同，这里只做「同义字段认领」，
// 不猜测枚举值（属性、种族、卡类），避免把 LIGHT 之类的外来值直接塞进渲染层。
const FIELD_ALIASES = {
  name: ['name', 'cardName', 'cardname', 'title'],
  description: ['description', 'desc', 'text', 'effect'],
  atk: ['atk', 'ATK'],
  def: ['def', 'DEF'],
  level: ['level', 'stars'],
  password: ['password', 'passcode', 'id', 'code'],
  image: ['image', 'imageUrl', 'image_url', 'art'],
};

const NUMERIC_FIELDS = new Set(['atk', 'def', 'level']);

/**
 * 判断导入的数据是否来自其它工具。
 *
 * 本项目导出的数据一定带有 cardType 与 description 两个字段，
 * 缺 cardType 且出现过 desc/cardName 之类字段时按外部格式处理。
 *
 * @param {unknown} data 解析后的 JSON 对象。
 * @returns {boolean} 是否需要做字段归一化。
 */
export const isForeignCard = data => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return false;
  }
  if ('cardType' in data) {
    return false;
  }
  return ['desc', 'cardName', 'cardname', 'text'].some(key => key in data);
};

/**
 * 把外部卡片数据归一成本项目的字段名。
 *
 * 只认领名称、描述、攻击、守备、等级、密码与图片，返回的对象可直接与
 * 当前卡型的默认值合并；无法识别的字段一律丢弃。
 *
 * @param {Record<string, unknown>} source 外部卡片数据。
 * @returns {Record<string, unknown>} 归一化后的字段集合。
 */
export const normalizeForeignCard = source => {
  const result = {};
  if (!source || typeof source !== 'object') {
    return result;
  }
  for (const [target, aliases] of Object.entries(FIELD_ALIASES)) {
    for (const key of aliases) {
      const value = source[key];
      if (value === undefined || value === null || value === '') {
        continue;
      }
      result[target] = value;
      break;
    }
  }
  NUMERIC_FIELDS.forEach(key => {
    if (!(key in result)) {
      return;
    }
    const value = Number(result[key]);
    if (Number.isFinite(value)) {
      result[key] = value;
    } else {
      delete result[key];
    }
  });
  if ('password' in result) {
    result.password = String(result.password).trim();
  }
  return result;
};

// 文件和 JSON 编辑器需要能辨认出卡片，不能把空对象或整套文件当成一张卡覆盖草稿。
export function readCardFile(raw, defaults) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || 'cards' in raw || raw.format === 'yugioh-card-set') {
    throw new TypeError('Expected a single card');
  }
  const fields = 'cardBack' in defaults ? ['image', 'cardBack']
    : 'logo' in defaults ? ['logo', 'konami', 'register']
      : ['name', 'cardType', 'description', 'password', 'image', 'type'];
  if (!isForeignCard(raw) && !fields.some(field => Object.hasOwn(raw, field))) {
    throw new TypeError('No card fields');
  }
  const data = readCardData(raw, defaults);
  if ('cardType' in defaults && !['monster', 'spell', 'trap', 'pendulum'].includes(data.type)) {
    throw new TypeError('Unknown card type');
  }
  return data;
}

// 单卡导入、批量导出和 JSON 编辑器使用同一套缺省值。先校验，再更新界面。
export function readCardData(raw, defaults) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || Object.hasOwn(raw, '__proto__')) {
    throw new TypeError('Expected a card object');
  }
  const data = { ...defaults, ...(isForeignCard(raw) ? normalizeForeignCard(raw) : raw) };
  if (data.overframe != null && !validOverframe(data.overframe)) throw new TypeError('Invalid overframe');
  if ('icon' in data && (data.type === 'spell' || data.type === 'trap')) {
    data.icon = cardIcon(data.type, data.icon);
  }
  if (data.password != null) data.password = String(data.password);
  // 单卡随后可能被加入套卡，导入与重新打开套卡必须接受同一组文本字段。
  if (Number.isFinite(data.package)) data.package = String(data.package);
  for (const field of ['name', 'image', 'description', 'pendulumDescription', 'package']) {
    if (!(field in data)) continue;
    if (data[field] == null) data[field] = '';
    if (typeof data[field] !== 'string') throw new TypeError('Invalid card text');
  }
  for (const field of ['nameZoom', 'typeZoom']) {
    if (field in data && (!Number.isFinite(data[field]) || data[field] < 0.75 || data[field] > 1.25)) {
      throw new TypeError(`Invalid ${field}`);
    }
  }
  const { pendulumScaleRight, pendulumDescriptionZoom } = data;
  if (pendulumScaleRight != null && (!Number.isInteger(pendulumScaleRight) || pendulumScaleRight < 0 || pendulumScaleRight > 13)) {
    throw new TypeError('Invalid pendulumScaleRight');
  }
  if (pendulumDescriptionZoom != null && (!Number.isFinite(pendulumDescriptionZoom) || pendulumDescriptionZoom < 0.5 || pendulumDescriptionZoom > 1.5)) {
    throw new TypeError('Invalid pendulumDescriptionZoom');
  }
  if (('descriptionZoom' in data && !Number.isFinite(data.descriptionZoom)) ||
      ('arrowList' in data && !Array.isArray(data.arrowList))) {
    throw new TypeError('Invalid card fields');
  }
  return data;
}
