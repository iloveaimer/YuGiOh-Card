<template>
  <div v-if="zones.length" class="card-hotspots">
    <button
      v-for="{ field, label, style } in zones"
      :key="field"
      type="button"
      :data-field="field"
      :aria-label="t(templateLabels[templateId]) + ' · ' + label"
      :style="style"
      @click="emit('select', field)"
    >
      <span aria-hidden="true" :data-label="label"><el-icon><EditPen /></el-icon></span>
    </button>
  </div>
</template>

<script setup>
import { EditPen } from '@element-plus/icons-vue';
import { computed } from 'vue';
import { t } from '@/i18n';

const props = defineProps({
  templateId: { type: String, required: true },
  data: { type: Object, required: true },
});
const emit = defineEmits(['select']);

const templateLabels = {
  yugioh: 'cardYugioh',
  'rush-duel': 'cardRushDuel',
  'yugioh-series-2': 'cardSeries2',
  'field-center': 'cardField',
};
const fieldLabels = { description: 'effect', pendulumDescription: 'pendulumDesc' };

// 按模板原始坐标定位，缩放、屏幕像素比和导出均不影响热区。
const zones = computed(() => {
  const { templateId, data } = props;
  const center = templateId === 'field-center';
  const width = center ? 1488 : 1394;
  const height = center ? 2079 : 2031;
  const result = [];
  const add = (field, x, y, w, h) => {
    result.push({
      field,
      label: field === 'atk' || field === 'def' ? field.toUpperCase() : t(fieldLabels[field] || field),
      style: {
        left: x / width * 100 + '%',
        top: y / height * 100 + '%',
        width: w / width * 100 + '%',
        height: h / height * 100 + '%',
      },
    });
  };
  const monster = data.type === 'monster';
  const pendulum = data.type === 'pendulum';
  const longName = (monster || pendulum) && !data.attribute;
  const symbol = monster || pendulum ? 'attribute' : 'icon';
  if (templateId === 'yugioh') {
    add('name', 100, 76, longName ? 1194 : 1050, 158);
    if (!longName) add(symbol, 1150, 76, 156, 158);
    // 灵摆效果区覆盖了卡图下部，只让露出的插画响应点击。
    if (pendulum) {
      add('image', 94, 364, 1205, 900);
      add('pendulumDescription', 208, 1264, 978, 245);
    } else {
      add('image', 170, 375, 1054, 1054);
    }
    const stats = data.atkBar && (monster || pendulum);
    add('description', 99, 1512, 1196, stats ? 310 : 406);
    if (stats) {
      const split = data.language === 'astral' ? 916 : 1008;
      add('atk', split - 346, 1822, 346, 126);
      if (pendulum || data.cardType !== 'link') add('def', split, 1822, 1304 - split, 126);
    }
  } else if (templateId === 'rush-duel') {
    add('name', 70, 56, longName ? 1254 : 1040, 144);
    if (!longName) add(symbol, 1120, 56, 156, 144);
    add('image', 70, 200, 1254, monster ? (data.maximumAtk ? 1040 : 1128) : 1258);
    if (monster) {
      add('atk', 300, 1328, 456, 141);
      add('def', 756, 1328, 480, 141);
    }
    add('description', 94, 1470, 1206, 431);
  } else if (templateId === 'yugioh-series-2') {
    add('name', 140, 111, longName ? 1114 : 963, 162);
    if (!longName) add(symbol, 1103, 111, 158, 162);
    add('image', 202, 468, 990, 1100);
    add('description', 137, 1660, monster ? 758 : 1120, 254);
    if (monster) {
      add('atk', 911, 1660, 346, 127);
      add('def', 911, 1787, 346, 127);
    }
  } else if (center && !data.cardBack) {
    add('image', 90, 85, 1308, 1907);
  }
  return result;
});
</script>

<style scoped lang="scss">
.card-hotspots {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;

  button {
    position: absolute;
    padding: 0;
    border: 0;
    border-radius: 4px;
    background: transparent;
    pointer-events: auto;
    cursor: pointer;
  }

  span {
    display: none;
    position: absolute;
    bottom: calc(100% + 5px);
    left: 50%;
    transform: translateX(-50%);
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 6px;
    background: var(--el-color-primary-dark-2);
    color: white;
    font: 500 12px/1.3 system-ui, sans-serif;
    white-space: nowrap;
    pointer-events: none;
    box-shadow: 0 2px 6px #14284640;

    &::after { content: attr(data-label); }
  }

  :is([data-field="name"], [data-field="attribute"], [data-field="icon"]) span {
    top: calc(100% + 5px);
    bottom: auto;
  }

  [data-field="image"] span {
    top: 8px;
    bottom: auto;
  }

  @mixin highlight {
    z-index: 1;
    outline: 2px solid var(--el-color-primary);
    outline-offset: -2px;
    box-shadow: inset 0 0 0 3px #f0f7ff;
    background: #1677ff1a;

    span { display: inline-flex; }
  }

  button:focus-visible,
  button:active { @include highlight; }

  @media (hover: hover) {
    button:hover { @include highlight; }
  }
}
</style>
