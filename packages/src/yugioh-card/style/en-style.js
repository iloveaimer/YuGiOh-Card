import { inheritProp } from '../../utils/index.js';

const base = inheritProp({
  fontFamily: 'ygo-en',
  name: {
    fontFamily: 'ygo-en-name',
    top: 73,
    fontSize: 136,
    letterSpacing: 0,
  },
  spellTrap: {
    fontFamily: 'ygo-en-race',
    top: 252,
    fontSize: 70,
    right: 142,
    letterSpacing: 0,
    icon: {
      marginTop: 10,
      marginLeft: 10,
    },
  },
  pendulumDescription: {
    top: 1284,
    fontSize: 34,
    letterSpacing: 0,
    lineHeight: 1.1,
  },
  effect: {
    fontFamily: 'ygo-en-race',
    top: 1526,
    fontSize: 52,
    letterSpacing: 0,
    lineHeight: 1.1,
  },
  description: {
    fontSize: 34,
    letterSpacing: 0,
    lineHeight: 1.1,
    smallFontSize: 28,
  },
});

const zoom = value => Number.isFinite(value) ? Math.min(1.25, Math.max(0.75, value)) : 1;

// 卡名和魔陷类型围绕各自的基准线缩放。怪兽种族栏的高度随字号变化，正文随之下移。
export function englishStyle({ nameZoom, typeZoom }) {
  const nameScale = zoom(nameZoom);
  const typeScale = zoom(typeZoom);
  if (nameScale === 1 && typeScale === 1) return base;
  const { name, effect, spellTrap } = base;
  const nameSize = Math.round(name.fontSize * nameScale);
  const spellSize = Math.round(spellTrap.fontSize * typeScale);
  const shift = Math.round((spellTrap.fontSize - spellSize) * 0.62);
  return {
    ...base,
    name: { ...name, fontSize: nameSize, top: name.top + Math.round((name.fontSize - nameSize) * 0.63) },
    effect: { ...effect, fontSize: Math.round(effect.fontSize * typeScale) },
    spellTrap: {
      ...spellTrap,
      fontSize: spellSize,
      top: spellTrap.top + shift,
      icon: { ...spellTrap.icon, marginTop: spellTrap.icon.marginTop - shift },
    },
  };
}

export default base;
