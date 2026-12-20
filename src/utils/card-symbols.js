// 通常魔法、通常陷阱在卡面上不印子类图标。永续符号两者共用。
export const CARD_ICONS = {
  spell: ['', 'equip', 'field', 'quick-play', 'ritual', 'continuous'],
  trap: ['', 'continuous', 'counter'],
};

export function cardIcon(type, icon) {
  return CARD_ICONS[type]?.includes(icon) ? icon : '';
}
