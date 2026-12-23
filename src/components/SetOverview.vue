<template>
  <div class="organizer">
    <div class="select-row">
      <button type="button" @click="toggleAll">{{ selection.length === cards.length ? t('clearCards') : t('selectAllCards') }}</button>
      <strong>{{ t('cardsSelected') }} {{ selection.length }} / {{ cards.length }}</strong>
      <small>{{ t('moveHint') }}</small>
    </div>
    <div ref="grid" class="gallery">
      <article
        v-for="(slot, i) in slots"
        :key="slot.id"
        :data-slot="slot.id"
        :class="{ checked: selection.includes(slot.id), target: target === i }"
        draggable="true"
        @dragstart="startDrag($event, i)"
        @dragover.prevent="target = i"
        @drop.stop.prevent="move(drag, i)"
        @dragend="endDrag"
        @keydown.alt.up.prevent="move(i, i - 1)"
        @keydown.alt.down.prevent="move(i, i + 1)"
      >
        <label>
          <input v-model="selection" type="checkbox" :value="slot.id">
          <span class="number">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="preview">
            <img
              v-if="slot.url || cardArtwork(cards[i])"
              :src="slot.url || cardArtwork(cards[i])"
              :class="{ full: slot.url }"
              alt=""
              draggable="false"
            >
            <el-icon v-else><Picture /></el-icon>
          </span>
          <strong :title="cards[i].name">{{ cards[i].name || t('untitledCard') }}</strong>
          <small>{{ cards[i].package || t(cards[i].type) }}</small>
        </label>
        <div class="tools">
          <button
            type="button"
            :disabled="i === 0"
            :aria-label="t('moveUp')"
            :title="t('moveUp')"
            @click="move(i, i - 1)"
          >
            <el-icon><ArrowLeft /></el-icon>
          </button>
          <button type="button" @click="emit('select', i)">{{ t('editTile') }}</button>
          <button
            type="button"
            :disabled="i === cards.length - 1"
            :aria-label="t('moveDown')"
            :title="t('moveDown')"
            @click="move(i, i + 1)"
          >
            <el-icon><ArrowRight /></el-icon>
          </button>
        </div>
      </article>
    </div>
    <form class="adjust" @submit.prevent="apply">
      <label class="number-cards"><input v-model="renumber" type="checkbox">{{ t('numberCards') }}</label>
      <div v-if="renumber" class="sequence">
        <label>{{ t('codePrefix') }}<input v-model="prefix" placeholder="GX01-SC" maxlength="40"></label>
        <label>{{ t('firstNumber') }}<input
          v-model.number="start"
          type="number"
          min="0"
          max="999999"
          required
        ></label>
        <label>{{ t('minDigits') }}<input
          v-model.number="digits"
          type="number"
          min="1"
          max="6"
          required
        ></label>
      </div>
      <div class="styles">
        <label>
          {{ t('font') }}
          <select v-model="font">
            <option :value="null">{{ t('noChange') }}</option>
            <option value="">{{ t('autoFont') }}</option>
            <option v-for="(key, value) in fonts" :key="value" :value="value">{{ t(key) }}</option>
            <option value="custom">{{ t('customFont') }}</option>
          </select>
        </label>
        <label>
          {{ t('rare') }}
          <select v-model="rare">
            <option :value="null">{{ t('noChange') }}</option>
            <option value="">{{ t('none') }}</option>
            <option v-for="value in rarities" :key="value" :value="value">{{ value.toUpperCase() }}</option>
          </select>
        </label>
      </div>
      <small>{{ t('sharedStyleHint') }}</small>
      <p v-if="plan.error" role="alert">{{ t(plan.error) }}</p>
      <p v-else-if="plan.collision" role="alert">{{ t('duplicateCode') }}</p>
      <div v-if="plan.changes.length" class="change-list">
        <strong>{{ t('previewBatch') }} ({{ plan.changes.length }})</strong>
        <ul>
          <li v-for="{ index, patch } of plan.changes" :key="index">
            <strong>{{ index + 1 }} · {{ cards[index].name || t('untitledCard') }}</strong>
            <span v-for="(value, key) in patch" :key="key">
              {{ t(key) }} {{ label(key, cards[index][key]) }} → {{ label(key, value) }}
            </span>
          </li>
        </ul>
      </div>
      <el-button type="primary" native-type="submit" :disabled="!plan.changes.length">
        {{ t('applyBatch') }}
      </el-button>
    </form>
  </div>
</template>

<script setup>
import { ArrowLeft, ArrowRight, Picture } from '@element-plus/icons-vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowReactive, shallowRef, toRaw, watch } from 'vue';
import { t } from '@/i18n';
import { cardArtwork, FONT_OPTIONS, moveItem, planBatch, sharedFonts, standardRarities } from '@/utils/set-tools';

const props = defineProps({
  cards: { type: Array, required: true },
  active: { type: Number, required: true },
  renderPreview: Function,
});
const emit = defineEmits(['select', 'reorder', 'apply']);
const grid = ref(null);
const slots = shallowRef(props.cards.map((_, id) => shallowReactive({ id, url: '', visible: false, started: false })));
const selection = ref([props.active]);
const indices = computed(() => {
  const ids = new Set(selection.value);
  return slots.value.flatMap(({ id }, i) => ids.has(id) ? [i] : []);
});
const selected = computed(() => indices.value.map(index => props.cards[index]));
const renumber = ref(false);
const prefix = ref('');
const start = ref(1);
const digits = ref(3);
const font = ref(null);
const rare = ref(null);
const fonts = computed(() => sharedFonts(selected.value));
const rarities = computed(() => standardRarities(selected.value.some(card => card.type === 'pendulum') ? 'pendulum' : 'monster'));
watch(fonts, value => {
  if (font.value && font.value !== 'custom' && !Object.hasOwn(value, font.value)) font.value = null;
});
watch(rarities, value => {
  if (rare.value && !value.includes(rare.value)) rare.value = null;
});
const options = computed(() => ({
  indices: indices.value, renumber: renumber.value, prefix: prefix.value,
  start: start.value, digits: digits.value, font: font.value, rare: rare.value,
}));
const plan = computed(() => {
  try {
    return planBatch(props.cards, options.value);
  } catch (err) {
    return { error: err.message, changes: [] };
  }
});
const fontLabels = Object.assign({ custom: 'customFont' }, ...Object.values(FONT_OPTIONS));
function label(key, value) {
  if (key === 'font') return value ? t(fontLabels[value] || value) : t('autoFont');
  if (key === 'rare') return value ? String(value).toUpperCase() : t('none');
  return value || '—';
}

function toggleAll() {
  selection.value = selection.value.length === props.cards.length ? [] : slots.value.map(item => item.id);
}

function apply() {
  if (plan.value.changes.length) emit('apply', options.value);
}

const drag = ref(null);
const target = ref(null);
function startDrag(event, i) {
  drag.value = i;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', String(i));
}

function endDrag() {
  drag.value = null;
  target.value = null;
}

function move(from, to) {
  endDrag();
  const moved = moveItem(slots.value, from, to);
  if (moved === slots.value) return;
  slots.value = moved;
  emit('reorder', from, to);
  nextTick(() => grid.value?.children[to]?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
}

// 只渲染可见缩略图，一次一张，排序时按稳定的槽位 ID 复用已生成的图片。
let observer;
let rendering = false;
let closed = false;
async function renderNext() {
  if (closed || rendering) return;
  const index = slots.value.findIndex(item => item.visible && !item.started);
  if (index < 0) return;
  const slot = slots.value[index];
  slot.started = true;
  rendering = true;
  try {
    const blob = await props.renderPreview({ ...toRaw(props.cards[index]) });
    if (!closed) slot.url = URL.createObjectURL(blob);
  } catch {
    // 预览资源不可用时保留原始插画。
  } finally {
    rendering = false;
    renderNext();
  }
}

onMounted(() => {
  if (!props.renderPreview || !window.IntersectionObserver) return;
  const byId = slots.value.slice();
  observer = new IntersectionObserver(records => {
    for (const record of records) byId[Number(record.target.dataset.slot)].visible = record.isIntersecting;
    renderNext();
  });
  for (const element of grid.value.children) observer.observe(element);
});

onBeforeUnmount(() => {
  closed = true;
  observer?.disconnect();
  for (const item of slots.value) if (item.url) URL.revokeObjectURL(item.url);
});
</script>

<style scoped lang="scss">
.organizer {
  display: grid;
  grid-template-columns: 1fr minmax(238px, 30%);
  gap: 16px;
  font-size: 13px;
  margin-top: 12px;
  button {
    border: none;
    background: transparent;
    color: var(--el-color-primary-dark-2);
    cursor: pointer;
    font: inherit;
    border-radius: 5px;
    &:disabled { color: var(--el-text-color-disabled); cursor: default; opacity: .4; }
    &:hover:not(:disabled) { background: var(--el-color-primary-light-9); }
  }
  small { color: var(--secondary-ink); font-size: 12px; line-height: 1.5; }
  input[type=checkbox] { accent-color: var(--el-color-primary); height: 15px; width: 15px; }
}
.select-row {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  button { padding: 6px 10px; background: var(--el-color-primary-light-9); }
  small { margin-left: auto; }
}
.gallery {
  min-width: 0;
  display: grid;
  align-content: start;
  grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
  gap: 10px;
  overflow: auto;
  max-height: 62dvh;
  article {
    border-radius: 8px;
    padding: 5px;
    min-width: 0;
    background: var(--panel);
    border: 1px solid var(--edge);
    &.checked { border-color: var(--el-color-primary); background: var(--el-color-primary-light-9); }
    &.target { box-shadow: inset 0 0 0 2px var(--el-color-primary); }
  }
  label { position: relative; display: block; cursor: pointer; text-align: center; }
  input { position: absolute; top: 1px; left: 1px; z-index: 1; }
  .number {
    position: absolute;
    right: 3px;
    top: 3px;
    border-radius: 4px;
    color: white;
    background: #0a1937cc;
    padding: 2px 4px;
    font-size: 11px;
  }
  strong, small { display: block; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }
  strong { margin-top: 6px; }
}
.preview {
  display: grid;
  place-items: center;
  height: clamp(130px, 19vh, 207px);
  img { width: 100%; height: 100%; object-fit: contain; max-height: clamp(130px, 19vh, 207px); }
  img:not(.full) { padding: 16px; }
}
.tools {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 3px;
  button { min-height: 32px; flex: 1; padding: 0; }
}
.adjust {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 12px;
  label { display: grid; gap: 5px; min-width: 0; }
  select, input:not([type=checkbox]) {
    min-width: 0;
    width: 100%;
    font: inherit;
    border-radius: 6px;
    padding: 7px;
    color: var(--ink);
    border: 1px solid var(--edge);
    background: var(--panel);
  }
  .number-cards { display: flex; align-items: center; cursor: pointer; font-weight: 600; }
  .sequence { display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 6px; }
  .styles { display: grid; grid-template-columns: 1.35fr 1fr; gap: 6px; }
  [role=alert] { margin: 0; color: var(--el-color-warning-dark-2); }
}
.change-list {
  ul { max-height: 24dvh; overflow: auto; padding: 0; list-style: none; margin: 8px 0 0; }
  li { border-top: 1px solid var(--edge); display: grid; gap: 4px; padding: 7px 0; overflow-wrap: anywhere; }
}
@media (max-width: 740px) {
  .organizer { grid-template-columns: minmax(0, 1fr); }
  .gallery { max-height: 40dvh; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); }
  .select-row small { display: none; }
}
</style>
