import lighthouse from './mist-harbor/lighthouse.svg?raw';
import ship from './mist-harbor/ship.svg?raw';
import tide from './mist-harbor/tide.svg?raw';
import yugiohDemo from './yugioh-demo.js';

// 把插画直接存进卡片数据，导出的 JSON 在离线环境也能还原整套卡。
const card = (svg, data) => ({
  ...yugiohDemo,
  image: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim()),
  password: '',
  arrowList: [],
  attribute: '',
  level: 0,
  monsterType: '',
  atk: 0,
  def: 0,
  ...data,
});

export const mistHarborCards = [
  card(lighthouse, {
    package: 'MST-001',
    name: '雾港灯塔',
    type: 'spell',
    icon: 'field',
    description: '①：这张卡发动时，可以从卡组将1张「逐光帆船」加入手卡。',
  }),
  card(ship, {
    package: 'MST-002',
    name: '逐光帆船',
    type: 'monster',
    cardType: 'effect',
    attribute: 'water',
    level: 4,
    monsterType: '机械族/效果',
    atk: 1600,
    def: 1200,
    description: '①：场上有「雾港灯塔」存在的场合，这张卡可以从手卡特殊召唤。',
  }),
  card(tide, {
    package: 'MST-003',
    name: '月落回潮',
    type: 'trap',
    description: '①：以墓地的1张「雾港灯塔」为对象才能发动。将那张卡加入手卡。',
  }),
];
