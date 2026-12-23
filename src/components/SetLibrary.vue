<template>
  <aside class="library" :aria-label="t('setMode')">
    <div class="set-title">
      <label>
        <input
          v-model="title"
          :placeholder="t('untitledSet')"
          :aria-label="t('setTitle')"
          @keydown.enter="$event.target.blur()"
        >
        <el-icon><EditPen /></el-icon>
      </label>
      <span>{{ String(cards.length).padStart(2, '0') }}</span>
    </div>
    <div ref="strip" class="card-list">
      <button
        v-for="(item, index) in cards"
        :key="index"
        type="button"
        class="card-entry"
        :class="{ target: hover === index && drag != null }"
        draggable="true"
        aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
        :title="t('moveHint')"
        :aria-current="index === active ? 'true' : undefined"
        @click="emit('select', index)"
        @dragstart="startDrag($event, index)"
        @dragover="dragOver($event, index)"
        @drop="drop($event, index)"
        @dragend="resetDrag"
        @keydown.alt.up.prevent="move(index, index - 1)"
        @keydown.alt.down.prevent="move(index, index + 1)"
      >
        <img
          v-if="cardArtwork(item)"
          :src="cardArtwork(item)"
          draggable="false"
          alt=""
          @load="measure"
          @error="measure"
        >
        <el-icon v-else><Picture /></el-icon>
        <span>
          <strong>{{ item.name || t('untitledCard') }}</strong>
          <small>{{ item.package || '#' + String(index + 1).padStart(3, '0') }} · {{ t(item.type) }}</small>
        </span>
      </button>
    </div>
    <div class="card-actions" role="group" :aria-label="t('cardActions')">
      <button class="new-card" type="button" @click="emit('add', false)">
        <el-icon><Plus /></el-icon>{{ t('addCard') }}
      </button>
      <button
        type="button"
        :title="t('copyCard')"
        :aria-label="t('copyCard')"
        @click="emit('add', true)"
      >
        <el-icon><CopyDocument /></el-icon>
      </button>
      <button
        type="button"
        :title="t('removeCard')"
        :aria-label="t('removeCard')"
        :disabled="cards.length < 2"
        @click="show('remove')"
      >
        <el-icon><Delete /></el-icon>
      </button>
    </div>
    <div class="set-tools">
      <button
        v-if="canUndo"
        class="undo"
        type="button"
        :aria-label="t('undoRename')"
        @click="emit('undo')"
      >
        <el-icon><RefreshLeft /></el-icon><span>{{ t('undoRename') }}</span>
      </button>
      <button
        class="overview"
        type="button"
        :aria-label="t('organizeSet')"
        :title="t('organizeSet')"
        @click="show('overview')"
      >
        <el-icon><Grid /></el-icon><span>{{ t('organizeSet') }}</span>
      </button>
      <button class="review" type="button" @click="show('review')">
        <el-icon><List /></el-icon>{{ t('checkSet') }}
        <span v-if="warnings" class="issues">{{ warnings }}</span>
        <el-icon v-else><CircleCheck /></el-icon>
      </button>
      <button
        class="batch"
        type="button"
        :aria-label="t('examples')"
        :title="t('examples')"
        @click="show('examples')"
      >
        <el-icon><Files /></el-icon><span>{{ t('examples') }}</span>
      </button>
      <small>{{ t('sessionHint') }}</small>
    </div>
    <dialog
      ref="dialog"
      class="set-dialog"
      :class="{ wide: page === 'overview' }"
      aria-labelledby="set-dialog-heading"
      @close="onClose"
    >
      <header>
        <h2 id="set-dialog-heading">{{ dialogTitle }}</h2>
        <button type="button" :aria-label="t('closePanel')" @click="dialog.close()">
          <el-icon><Close /></el-icon>
        </button>
      </header>
      <SetOverview
        v-if="page === 'overview'"
        :cards="cards"
        :active="active"
        :render-preview="renderPreview"
        @select="finish('select', $event)"
        @reorder="(from, to) => emit('reorder', from, to)"
        @apply="finish('batch-edit', $event)"
      />
      <form v-else-if="page === 'rename'" @submit.prevent="applyRename">
        <label class="rename-field">
          {{ t('name') }}
          <input ref="renameField" v-model="newName" required>
        </label>
        <p v-if="error" role="alert">{{ t(error) }}</p>
        <template v-if="incoming.length">
          <label class="link-check">
            <input v-model="linked" type="checkbox">
            {{ t('linkNames') }} ({{ incoming.length }})
          </label>
          <ul class="changes">
            <li v-for="(item, index) in incoming" :key="index">
              <b>{{ cards[item.index].name }} · {{ fieldTitle(item.field) }}</b>
              <span>「{{ item.name }}」<template v-if="linked && !error && newName.trim() !== item.name"> → <mark>「{{ newName.trim() }}」</mark></template></span>
            </li>
          </ul>
        </template>
        <footer>
          <el-button @click="dialog.close()">{{ t('cropCancel') }}</el-button>
          <el-button
            native-type="submit"
            type="primary"
            :disabled="!!error || !changed"
          >
            {{ t('applyRename') }}
          </el-button>
        </footer>
      </form>
      <template v-else-if="page === 'review'">
        <p class="summary" role="status">
          {{ t('cardRefs') }} {{ report.references.length }} · {{ t('toReview') }} {{ warnings }}
        </p>
        <div v-for="issue in duplicates" :key="issue.key">
          <p v-for="value in issue.values" :key="value" class="duplicate">
            {{ t(issue.key) }} · {{ value }}
          </p>
        </div>
        <button
          v-for="(item, index) in report.references"
          :key="index"
          type="button"
          class="reference"
          :class="{ attention: item.status !== 'matched' }"
          @click="goTo(item)"
        >
          <span>
            <b>{{ cards[item.index].name }} · {{ fieldTitle(item.field) }}</b>
            <span>→ 「{{ item.name }}」</span>
          </span>
          <small>{{ t('ref_' + item.status) }} ↗</small>
        </button>
        <p class="explain">{{ t('refHint') }}</p>
        <h3>{{ t('checkDetails') }}</h3>
        <p class="explain">{{ t('checkHint') }}</p>
        <p v-if="!diagnostics.length" class="summary">{{ t('checksClear') }}</p>
        <button
          v-for="item in diagnostics"
          :key="item.index"
          type="button"
          class="reference diagnostic"
          @click="finish('select', item.index)"
        >
          <span>
            <b>{{ item.index + 1 }} · {{ cards[item.index].name || t('untitledCard') }}</b>
            <span v-for="issue in item.issues" :key="issue" class="advice">
              {{ t(issue) }}
              <template v-if="issue === 'checkSmallArt'"> ({{ item.image.width }} × {{ item.image.height }} px)</template>
            </span>
          </span>
          <small>{{ t('editTile') }} ↗</small>
        </button>
      </template>
      <template v-else-if="page === 'batch'">
        <div class="batch-options">
          <strong>{{ title || t('untitledSet') }} · {{ cards.length }} PNG · {{ scale }}×</strong>
          <el-button type="primary" :disabled="busy" @click="confirm">{{ t('exportSetPng') }}</el-button>
          <SetOutput
            :busy="busy"
            :cards="cards"
            :render-preview="renderPreview"
            @output="finish('output', $event)"
          />
          <label>
            {{ t('batchTemplate') }}
            <select v-model="templateId">
              <option v-for="option in templates" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
          <el-button :disabled="busy" @click="chooseFiles">{{ t('exportFiles') }}</el-button>
        </div>
      </template>
      <template v-else-if="page === 'examples'">
        <p>{{ t('replaceSet') }}</p>
        <div class="batch-options">
          <el-button @click="loadExample('classic')">{{ t('classicSet') }}</el-button>
          <el-button @click="loadExample('harbor')">{{ t('harborSet') }}</el-button>
        </div>
      </template>
      <template v-else-if="page">
        <strong v-if="page === 'open' && project">{{ project.title || t('untitledSet') }} ({{ project.cards.length }})</strong>
        <p>{{ page === 'remove' ? t('confirmRemove') + '「' + cards[active].name + '」' : t('replaceSet') }}</p>
        <footer>
          <el-button @click="dialog.close()">{{ t('cropCancel') }}</el-button>
          <el-button :type="page === 'remove' ? 'danger' : 'primary'" @click="confirm">
            {{ dialogTitle }}
          </el-button>
        </footer>
      </template>
    </dialog>
  </aside>
</template>

<script setup>
import { CircleCheck, Close, CopyDocument, Delete, EditPen, Files, Grid, List, Picture, Plus, RefreshLeft } from '@element-plus/icons-vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowReactive, watch } from 'vue';
import SetOutput from './SetOutput.vue';
import SetOverview from './SetOverview.vue';
import { t } from '@/i18n';
import { renameInSet } from '@/utils/card-set';
import { cardArtwork, reviewCard } from '@/utils/set-tools';

const props = defineProps({
  cards: { type: Array, required: true },
  active: { type: Number, required: true },
  report: { type: Object, required: true },
  busy: Boolean,
  renderPreview: Function,
  templates: { type: Array, required: true },
  scale: { type: Number, required: true },
  project: Object,
  canUndo: Boolean,
});
const title = defineModel('title', { type: String });
const emit = defineEmits([
  'select', 'add', 'rename', 'undo', 'remove', 'open', 'create', 'batch', 'files',
  'classic', 'harbor', 'locate', 'dismiss', 'reorder', 'batch-edit', 'output',
]);
const templateId = ref('yugioh');
const strip = ref(null);
const dialog = ref(null);
const page = ref('');
const titles = {
  review: 'checkSet', rename: 'renameCard', remove: 'removeCard', open: 'openSet',
  create: 'newSet', batch: 'batchExport', examples: 'examples', overview: 'organizeSet',
};
const dialogTitle = computed(() => page.value ? t(titles[page.value]) : '');
const renameField = ref(null);
const linked = ref(true);
const newName = ref('');
const current = computed(() => props.cards[props.active].name || '');
const incoming = computed(() => props.report.references.filter(item => item.name === current.value.trim()));
const changed = computed(() => newName.value.trim() !== current.value.trim());
const duplicates = computed(() => [
  { key: 'duplicateName', values: props.report.duplicateNames },
  { key: 'duplicateCode', values: props.report.duplicateCodes },
]);
// 使用卡片列表已经加载的图片测量尺寸，不重复请求远程图片。
const dimensions = shallowReactive(new Map());
function measure(event) {
  const image = event.currentTarget;
  dimensions.set(image.getAttribute('src'), event.type === 'error'
    ? { failed: true }
    : { width: image.naturalWidth, height: image.naturalHeight });
}
watch(() => props.cards.map(cardArtwork), images => {
  const used = new Set(images);
  for (const src of dimensions.keys()) if (!used.has(src)) dimensions.delete(src);
});
const diagnostics = computed(() => props.cards.flatMap((card, index) => {
  const image = dimensions.get(cardArtwork(card));
  const issues = reviewCard(card, image);
  return issues.length ? [{ index, image, issues }] : [];
}));
const warnings = computed(() => props.report.references.filter(item => item.status !== 'matched').length +
  props.report.duplicateNames.length + props.report.duplicateCodes.length +
  diagnostics.value.reduce((count, item) => count + item.issues.length, 0));
const fieldTitle = field => t(field === 'pendulumDescription' ? 'pendulumDesc' : 'effect');
const error = computed(() => {
  try {
    renameInSet(props.cards, props.active, newName.value, linked.value);
    return '';
  } catch (err) {
    return err.message;
  }
});

// 手机横排、桌面竖排切换时也要看得见选中卡片。只滚动列表，避免移动编辑页。
function revealCurrent() {
  const list = strip.value;
  const item = list?.querySelector('[aria-current]');
  if (!item) return;
  const box = list.getBoundingClientRect();
  const card = item.getBoundingClientRect();
  if (card.left < box.left) list.scrollLeft += card.left - box.left;
  else if (card.right > box.right) list.scrollLeft += card.right - box.right;
  if (card.top < box.top) list.scrollTop += card.top - box.top;
  else if (card.bottom > box.bottom) list.scrollTop += card.bottom - box.bottom;
}
const stripObserver = new ResizeObserver(revealCurrent);
onMounted(() => stripObserver.observe(strip.value));
onBeforeUnmount(() => stripObserver.disconnect());
watch(() => props.active, revealCurrent, { flush: 'post' });

async function show(action) {
  page.value = action;
  newName.value = current.value;
  linked.value = incoming.value.length > 0 && !props.report.duplicateNames.includes(current.value.trim());
  await nextTick();
  dialog.value.showModal();
  if (action === 'rename') renameField.value.select();
}

const drag = ref(null);
const hover = ref(null);

function resetDrag() {
  drag.value = hover.value = null;
}

function startDrag(event, index) {
  drag.value = index;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', String(index));
}

function dragOver(event, index) {
  if (drag.value == null) return;
  event.preventDefault();
  hover.value = index;
}

function drop(event, index) {
  if (drag.value == null) return;
  event.preventDefault();
  move(drag.value, index);
  resetDrag();
}

function move(from, to) {
  if (from === to || to < 0 || to >= props.cards.length) return;
  emit('reorder', from, to);
  nextTick(() => strip.value?.children[to]?.focus());
}

function finish(action, payload) {
  dialog.value.close();
  emit(action, payload);
}

function onClose() {
  if (dialog.value.open) return;
  if (page.value === 'open') emit('dismiss');
  page.value = '';
}

function applyRename() {
  if (error.value || !changed.value) return;
  dialog.value.close();
  emit('rename', newName.value, linked.value);
}

function confirm() {
  const action = page.value;
  dialog.value.close();
  emit(action);
}

function chooseFiles() {
  dialog.value.close();
  emit('files', templateId.value);
}

function loadExample(name) {
  dialog.value.close();
  emit(name);
}

function goTo(item) {
  dialog.value.close();
  emit('locate', item);
}

defineExpose({ show });
</script>

<style scoped lang="scss">
.library {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: clamp(204px, 18vw, 264px);
  padding: 20px 14px 16px;
  background: var(--panel);
  border-right: 1px solid var(--edge);
  color: var(--ink);
  min-height: 0;
}
button:not(.el-button) {
  background: transparent;
  border: none;
  font: inherit;
  color: inherit;
  display: flex;
  gap: 8px;
  align-items: center;
  cursor: pointer;
  padding: 0;
  border-radius: 8px;
  &:hover { background: var(--el-color-primary-light-9); }
  &:disabled { cursor: not-allowed; opacity: .6; }
  .el-icon { font-size: 17px; flex: none; }
}
.set-title, .set-title label {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.set-title {
  padding: 0 4px;
  label { flex: 1; cursor: text; }
  input {
    padding: 3px 0;
    min-width: 0;
    width: 100%;
    border: 0;
    border-bottom: 1px solid transparent;
    color: inherit;
    font-family: inherit;
    font-weight: 600;
    font-size: 17px;
    line-height: 1.4;
    text-overflow: ellipsis;
    background: transparent;
    &:hover { border-color: var(--el-color-primary-light-5); }
  }
  span, .el-icon { color: var(--secondary-ink); font-size: 13px; }
}
.card-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow: auto;
  scrollbar-width: thin;
  padding: 2px;
  button.card-entry {
    text-align: left;
    padding: 9px;
    gap: 11px;
    border: 1px solid transparent;
    &.target { box-shadow: inset 0 0 0 2px var(--el-color-primary); }
    &[aria-current] { border-color: var(--el-color-primary); background: var(--el-color-primary-light-9); color: var(--el-color-primary-dark-2); }
    img, > .el-icon {
      width: 46px;
      height: 46px;
      border-radius: 5px;
      object-fit: cover;
      background: #e1eaf6;
      flex: none;
    }
    > span { min-width: 0; }
    strong, small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    strong { font-size: 14px; font-weight: 600; }
    small { margin-top: 6px; font-size: 11px; color: var(--secondary-ink); }
  }
}
.card-actions {
  display: flex;
  gap: 4px;
  button { padding: 9px; color: var(--el-color-primary-dark-2); justify-content: center; }
  button.new-card { flex: 1; border: 1px dashed #a8bcd9; font-size: 13px; gap: 4px; padding-inline: 4px; }
  button:last-child:hover:not(:disabled) { color: #ad3628; background: #f8eeeb; }
}
.set-tools {
  margin-top: auto;
  display: grid;
  gap: 6px;
  button { padding: 10px; font-size: 13px; }
  button.review, button.batch, button.overview { color: var(--el-color-primary-dark-2); }
  button.review { background: var(--el-color-primary-light-9); }
  .review > :last-child { margin-left: auto; }
  .issues { font-weight: 700; color: #a03822; }
  small { font-size: 12px; line-height: 1.6; color: var(--secondary-ink); padding: 4px; }
}
.batch-options {
  display: grid;
  gap: 12px;
  margin-top: 16px;
  strong { overflow-wrap: anywhere; }
  .el-button { margin: 0; }
  label {
    padding-top: 16px;
    margin-top: 6px;
    border-top: 1px solid var(--edge);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 14px;
  }
  select { padding: 6px; border: 1px solid var(--edge); border-radius: 6px; }
}
.set-dialog {
  width: min(448px, 94vw);
  &.wide { width: min(1050px, 95vw); }
  padding: 22px;
  max-height: 88dvh;
  color: var(--ink);
  border: 1px solid var(--edge);
  border-radius: 15px;
  box-shadow: 0 16px 70px #14284638;
  &::backdrop { background: #14284657; }
  header, footer { display: flex; align-items: center; justify-content: space-between; }
  h2 { margin: 0; font-size: 18px; }
  p { line-height: 1.6; }
  header button { padding: 8px; }
  footer { justify-content: flex-end; margin-top: 22px; }
  .summary { color: var(--el-color-primary-dark-2); }
  .advice { display: block; font-size: 13px; line-height: 1.6; }
  .diagnostic { overflow-wrap: anywhere; }
  h3 { margin: 18px 0 0; font-size: 15px; }
  h3 + .explain { margin: 6px 0 12px; }
  .explain { color: var(--secondary-ink); font-size: 13px; margin: 18px 0 0; }
  .rename-field { display: grid; gap: 6px; margin: 18px 0; }
  .rename-field input { border: 1px solid #a8bcd9; padding: 10px; border-radius: 6px; font-size: 16px; }
  .link-check { display: flex; gap: 7px; align-items: center; }
  input[type=checkbox] { width: 16px; height: 16px; accent-color: var(--el-color-primary); }
  .changes { list-style: none; padding: 0; }
  .changes li, button.reference {
    padding: 12px 4px;
    border-top: 1px solid var(--edge);
    line-height: 1.5;
    text-align: left;
    b { display: block; margin-bottom: 4px; font-size: 12px; color: var(--secondary-ink); }
    mark { color: #003eb3; background: var(--el-color-primary-light-8); }
  }
  button.reference { border-radius: 0; width: 100%; justify-content: space-between; }
  .reference small { flex: none; color: var(--el-color-primary-dark-2); }
  .attention small, .duplicate, [role=alert] { color: #a43824; }
}
@media (max-width: 1100px) {
  .library { width: 184px; padding-inline: 9px; }
  .card-list button.card-entry { gap: 7px; padding: 6px; }
}
@media (max-width: 900px) {
  .library {
    width: 100%;
    padding: 10px 12px;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    border: 0;
    border-bottom: 1px solid var(--edge);
  }
  .set-title { gap: 4px; }
  .set-title input { font-size: 15px; }
  .card-list {
    flex-direction: row;
    grid-area: 2 / 1 / 3 / 2;
    button.card-entry { flex: none; padding: 5px 8px; }
    button.card-entry img, button.card-entry > .el-icon { width: 32px; height: 32px; }
    button.card-entry strong { font-size: 13px; max-width: 115px; }
    button.card-entry small { display: none; }
  }
  .card-actions {
    grid-area: 2 / 2;
    align-items: center;
    button { padding: 7px; }
    button.new-card { padding: 7px; }
  }
  .set-tools {
    grid-area: 1 / 2;
    display: flex;
    justify-content: flex-end;
    margin: 0;
    button { font-size: 12px; padding: 8px 6px; gap: 4px; }
    small, .review > .el-icon:last-child { display: none; }
  }
}
@media (max-width: 600px) {
  .set-dialog.wide { padding: 14px; }
  .set-tools .batch span, .set-tools .overview span, .set-tools .undo span { display: none; }
}
@media (max-width: 480px) {
  .set-title span, .set-title .el-icon { display: none; }
  .card-list { grid-column: 1 / -1; margin-right: 110px; }
  .card-actions {
    justify-self: end;
    button.new-card { font-size: 0; gap: 0; }
  }
}
</style>
