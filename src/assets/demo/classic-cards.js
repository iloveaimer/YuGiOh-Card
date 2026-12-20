export const CLASSIC_PASSWORDS = { spell: '55144522', trap: '44095762' };
// 卡图服务使用官方数据库的 CID，和卡片左下角的八位密码不同。
const CLASSIC_CIDS = { spell: 4844, trap: 4887 };

export const CLASSIC_TEXTS = {
  monster: {
    sc: {
      name: '青眼白龙',
      monsterType: '龙族/通常',
      description: '以高攻击力著称的传说之龙。任何对手都能将之粉碎，其破坏力不可估量。',
    },
    tc: {
      name: '青眼白龍',
      monsterType: '龍族/通常',
      description: '以高攻擊力著稱的傳說之龍。任何對手都能將之粉碎，其破壞力不可估量。',
    },
    jp: {
      name: '青眼の白龍',
      monsterType: 'ドラゴン族/通常',
      description: '高い攻撃力を誇る伝説のドラゴン。どんな相手でも粉砕する、その破壊力は計り知れない。',
    },
    en: {
      name: 'Blue-Eyes White Dragon',
      monsterType: 'Dragon/Normal',
      description: 'This legendary dragon is a powerful engine of destruction. Virtually invincible, very few have faced this awesome creature and lived to tell the tale.',
    },
    kr: {
      name: '푸른 눈의 백룡',
      monsterType: '드래곤족/일반',
      description: '높은 공격력을 자랑하는 전설의 드래곤. 어떤 상대든 박살내는, 그 파괴력은 이루 헤아릴 수 없다.',
    },
    astral: {
      name: 'ブルーアイズ・ホワイト・ドラゴン',
      monsterType: 'ドラゴンゾク/ツウジョウ',
      description: 'たかいこうげきりょくをほこるでんせつのドラゴン。どんなあいてでもふんさいする、そのはかいりょくははかりしれない。',
    },
  },
  spell: {
    sc: { name: '强欲之壶', description: '①：自己从卡组抽2张。' },
    tc: { name: '強欲之壺', description: '①：自己從牌組抽2張。' },
    jp: { name: '強欲な壺', description: '①：自分は２枚ドローする。' },
    en: { name: 'Pot of Greed', description: 'Draw 2 cards.' },
    kr: { name: '욕망의 항아리', description: '①: 자신은 덱에서 2장 드로우한다.' },
    astral: { name: 'ゴウヨクナツボ', description: '①：じぶんは２まいドローする。' },
  },
  trap: {
    sc: {
      name: '神圣防护罩 - 反射镜力',
      description: '①：对方怪兽攻击宣言时才能发动。将对方场上的攻击表示怪兽全部破坏。',
    },
    tc: {
      name: '神聖防護罩 - 反射鏡力',
      description: '①：對方怪獸攻擊宣言時才能發動。將對方場上的攻擊表示怪獸全部破壞。',
    },
    jp: {
      name: '聖なるバリア －ミラーフォース－',
      description: '①：相手モンスターの攻撃宣言時に発動できる。相手フィールドの攻撃表示モンスターを全て破壊する。',
    },
    en: {
      name: 'Mirror Force',
      description: 'When an opponent\'s monster declares an attack: Destroy all your opponent\'s Attack Position monsters.',
    },
    kr: {
      name: '성스러운 방어막 거울의 힘',
      description: '①: 상대 몬스터의 공격 선언시에 발동할 수 있다. 상대 필드의 공격 표시 몬스터를 전부 파괴한다.',
    },
    astral: {
      name: 'セイナルバリア －ミラーフォース－',
      description: '①：あいてモンスターのこうげきせんげんじにはつどうできる。あいてフィールドのこうげきひょうじモンスターをすべてはかいする。',
    },
  },
};

export function createClassicCard(type, language, defaults, getImageUrl) {
  const texts = CLASSIC_TEXTS[type];
  const lang = Object.hasOwn(texts, language) ? language : 'sc';
  const card = { ...defaults, ...texts[lang], language: lang, type };
  if (type === 'monster') {
    if (card.arrowList) card.arrowList = [...card.arrowList];
    return card;
  }
  return {
    ...card,
    password: CLASSIC_PASSWORDS[type],
    image: getImageUrl(CLASSIC_CIDS[type]),
    package: '',
    icon: '',
    attribute: '',
    level: 0,
    monsterType: '',
    ...('atkBar' in defaults && { atkBar: false, arrowList: [] }),
    atk: 0,
    def: 0,
  };
}

export function createClassicSet(defaults, getImageUrl, language = defaults.language) {
  return {
    title: '经典三卡',
    cards: ['monster', 'spell', 'trap'].map(type =>
      createClassicCard(type, language, defaults, getImageUrl)),
  };
}
