<template>
  <el-button
    size="small"
    :icon="PictureFilled"
    aria-haspopup="dialog"
    @click="open"
  >
    {{ t('overframe') }}
  </el-button>
  <div v-if="layer" class="overframe-entry">
    <el-switch
      size="small"
      :aria-label="t('showOverframe')"
      :model-value="layer.enabled"
      :active-text="t('showOverframe')"
      @change="enabled => emit('apply', { ...toRaw(layer), enabled })"
    />
    <el-button
      text
      size="small"
      :icon="Delete"
      @click="emit('apply', null)"
    >
      {{ t('removeOverframe') }}
    </el-button>
  </div>
  <dialog
    ref="dialog"
    class="overframe-dialog"
    :aria-label="t('overframe')"
    @close="dispose"
    @keydown="shortcut"
  >
    <div class="layout">
      <div
        ref="stage"
        class="art-stage"
        :class="{ painting: tool !== 'move' }"
        tabindex="0"
        :aria-label="t('overframeHint')"
        @pointerdown="begin"
        @pointermove="drag"
        @pointerleave="cursor = null"
        @lostpointercapture="finish"
        @keydown.left.prevent="nudge(-1, 0, $event)"
        @keydown.right.prevent="nudge(1, 0, $event)"
        @keydown.up.prevent="nudge(0, -1, $event)"
        @keydown.down.prevent="nudge(0, 1, $event)"
      >
        <div ref="view" class="art-view" />
        <i v-if="cursor && brushing" :style="{ ...cursor, width: size / 13.94 + '%' }" />
        <svg v-if="vertices.length" viewBox="0 0 1394 2031" aria-hidden="true">
          <polygon :points="vertices.join(' ')" />
          <circle
            v-for="([x, y], index) in vertices"
            :key="index"
            :cx="x"
            :cy="y"
            :r="index ? 6 : 13"
          />
        </svg>
      </div>
      <div class="controls">
        <div class="buttons">
          <input
            ref="file"
            type="file"
            hidden
            accept="image/png,image/webp"
            @change="select"
          >
          <el-button size="small" :icon="Upload" @click="file.click()">{{ t('importSubject') }}</el-button>
          <el-button
            v-if="image === blueEyes && !draft?.src"
            size="small"
            text
            :disabled="loading"
            @click="start(blueEyesOverframe())"
          >
            {{ t('blueEyesPreset') }}
          </el-button>
          <el-button
            v-if="image && draft?.src"
            size="small"
            text
            :disabled="loading"
            @click="useArtwork"
          >
            {{ t('useArtwork') }}
          </el-button>
        </div>
        <p v-if="error" role="alert">{{ t('cropError') }}</p>
        <p v-if="loading" role="status">{{ t('cropLoading') }}</p>
        <p v-else-if="!draft">{{ t('subjectHint') }}</p>
        <template v-if="draft">
          <div class="buttons modes">
            <button
              v-for="full in [false, true]"
              :key="String(full)"
              type="button"
              :aria-pressed="draft.full === full"
              @click="chooseMode(full)"
            >
              {{ t(full ? 'fullArt' : 'partialArt') }}
            </button>
          </div>
          <div class="toolbar">
            <div class="tools" role="toolbar" :aria-label="t('overframe')">
              <button
                v-for="item in tools"
                :key="item.id"
                type="button"
                :aria-label="t('artTool_' + item.id)"
                :aria-pressed="tool === item.id"
                :aria-keyshortcuts="item.key"
                @click="setTool(item.id)"
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path :d="item.icon" :stroke-dasharray="item.dash" />
                </svg>
                <span aria-hidden="true">{{ t('artTool_' + item.id) }}</span>
                <kbd aria-hidden="true">{{ item.key }}</kbd>
              </button>
            </div>
            <el-button
              class="icon"
              text
              :icon="RefreshLeft"
              :aria-label="t('undoBrush')"
              :disabled="!draft.strokes.length && !vertices.length"
              @click="step(false)"
            />
            <el-button
              class="icon"
              text
              :icon="RefreshRight"
              :aria-label="t('redoBrush')"
              :disabled="!future.length || !!vertices.length"
              @click="step(true)"
            />
          </div>
          <div class="options">
            <div v-if="tool !== 'move'" class="buttons">
              <button
                v-for="id in ['paint', 'erase']"
                :key="id"
                type="button"
                :aria-pressed="direction === id"
                @click="direction = id; refresh()"
              >
                {{ t('artTool_' + id) }}
              </button>
              <label class="guide">
                <input v-model="guide" type="checkbox" @change="refresh">
                {{ t('artGuide') }}
              </label>
            </div>
            <template v-if="tool === 'polygon'">
              <div class="buttons">
                <el-button size="small" :disabled="vertices.length < 3" @click="completePolygon">{{ t('finishShape') }}</el-button>
                <el-button
                  size="small"
                  text
                  :disabled="!vertices.length"
                  @click="vertices = []"
                >
                  {{ t('discardShape') }}
                </el-button>
              </div>
            </template>
            <label v-else-if="brushing">
              {{ t('brushSize') }}
              <input
                v-model.number="size"
                type="range"
                min="6"
                max="340"
                step="2"
              >
              <output>{{ size }}</output>
            </label>
            <div v-else class="position">
              <label v-for="axis in ['x', 'y']" :key="axis">
                {{ axis.toUpperCase() }}
                <input
                  type="number"
                  step="1"
                  min="-6000"
                  max="6000"
                  :value="draft[axis]"
                  :aria-label="t(axis === 'x' ? 'artX' : 'artY')"
                  @change="setOffset(axis, $event.target)"
                >
              </label>
              <el-button size="small" text @click="center">{{ t('cropCenter') }}</el-button>
            </div>
          </div>
          <div class="rule" />
          <label>
            {{ t('cropZoom') }}
            <input
              type="range"
              :min="minZoom"
              max="400"
              :value="Math.round(draft.zoom * 100)"
              :disabled="!!vertices.length"
              @input="zoom($event.target.valueAsNumber / 100)"
            >
            <output>{{ Math.round(draft.zoom * 100) }}%</output>
          </label>
          <label v-if="draft.full">
            {{ t('frameOpacity') }}
            <input
              type="range"
              min="0"
              max="100"
              :value="Math.round(draft.frameOpacity * 100)"
              @input="draft.frameOpacity = $event.target.valueAsNumber / 100; refresh()"
            >
            <output>{{ Math.round(draft.frameOpacity * 100) }}%</output>
          </label>
          <label>
            {{ t('effectOpacity') }}
            <input
              type="range"
              min="0"
              max="100"
              :value="Math.round(draft.opacity * 100)"
              @input="draft.opacity = $event.target.valueAsNumber / 100; refresh()"
            >
            <output>{{ Math.round(draft.opacity * 100) }}%</output>
          </label>
          <div class="edge-options">
            <div class="edge-heading">
              <span>{{ t('overframeEdge') }}</span>
              <label v-if="draft.full && !draft.src">
                <input v-model="draft.softFrame" type="checkbox" @change="refresh">
                {{ t('softenFrame') }}
              </label>
            </div>
            <div class="edges" role="group" :aria-label="t('overframeEdge')">
              <button
                v-for="style in edgeStyles"
                :key="style"
                type="button"
                :title="style === 'prism' ? t('prismHint') : undefined"
                :aria-pressed="(draft.edge || 'original') === style"
                @click="draft.edge = style; refresh()"
              >
                <i :style="{ background: edgePreview(style) }" />
                {{ t('edge_' + style) }}
              </button>
            </div>
          </div>
          <div class="note">
            <p class="hint">{{ t(tool === 'polygon' ? 'polygonHint' : brushing ? 'brushHint' : 'overframeMoveHint') }}</p>
            <el-button text size="small" @click="reset">{{ t('cropReset') }}</el-button>
          </div>
        </template>
        <div class="actions">
          <el-button @click="dialog.close()">{{ t('cropCancel') }}</el-button>
          <el-button type="primary" :disabled="!draft || loading || (vertices.length > 0 && vertices.length < 3)" @click="apply">
            {{ t('cropApply') }}
          </el-button>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { Delete, PictureFilled, RefreshLeft, RefreshRight, Upload } from '@element-plus/icons-vue';
import { computed, onBeforeUnmount, ref, toRaw } from 'vue';
import { YugiohCard } from 'yugioh-card';
import { overframeRect } from '../../packages/src/yugioh-card/overframe-layout.js';
import { edgeColors, edgeStyles } from '../../packages/src/yugioh-card/overframe-edge.js';
import { blueEyesOverframe } from '@/assets/demo/blue-eyes-overframe.js';
import blueEyes from '@/assets/image/blue-eyes-old.jpg';
import { readImage } from '@/utils/read-image.js';
import { t } from '@/i18n';

const props = defineProps({ image: String, layer: Object, readCard: Function, resourcePath: String });
const emit = defineEmits(['apply', 'open']);
const dialog = ref(null);
const file = ref(null);
const view = ref(null);
const stage = ref(null);
const cursor = ref(null);
const draft = ref(null);
const future = ref([]);
// 工具按语义分两类：移动改位置，勾边与画笔决定哪些部分出框。快捷键沿用绘图软件习惯。
const tools = [
  { id: 'move', key: 'V', icon: 'M10 3.5v13M3.5 10h13M7.6 6.4 10 4l2.4 2.4M7.6 13.6 10 16l2.4-2.4M6.4 7.6 4 10l2.4 2.4M13.6 7.6 16 10l-2.4 2.4' },
  { id: 'polygon', key: 'L', dash: '3 2', icon: 'M4.5 11.5 5.5 5l6.5 1.5 3.5 7-8.5 2z' },
  { id: 'brush', key: 'B', icon: 'M13 3.6l3.4 3.4-8.2 8.2-4.2.8.8-4.2zM11.8 4.8l3.4 3.4' },
];
const tool = ref('move');
const direction = ref('paint');
const guide = ref(true);
const vertices = ref([]);
const brushing = computed(() => tool.value === 'brush');
const size = ref(100);
const error = ref(false);
const loading = ref(false);
let card, pointer, frame, alternate, savedArt, request = 0;

function edgePreview(style) {
  const palette = edgeColors(card.data, style) || ['#2a293f', '#747d9b', '#242540'];
  return 'linear-gradient(120deg, ' + palette.join(',') + ')';
}

function dispose() {
  request++;
  cancelAnimationFrame(frame);
  frame = pointer = cursor.value = null;
  card?.leafer.destroy();
  card = null;
  alternate = savedArt = null;
  guide.value = true;
  view.value?.replaceChildren();
  draft.value = null;
  vertices.value = [];
  future.value = [];
  error.value = loading.value = false;
}

// 弹窗使用独立卡面，拖动和画笔操作都不会写入主草稿。
function open() {
  emit('open');
  dialog.value.showModal();
  const data = { ...props.readCard(), overframe: null, scale: 0.6 };
  card = new YugiohCard({ view: view.value, resourcePath: props.resourcePath, data });
  if (props.layer) {
    const value = toRaw(props.layer);
    start({ frameOpacity: 0, ...value, enabled: true, strokes: [...value.strokes] });
  } else if (props.image === blueEyes) start(blueEyesOverframe());
  else if (props.image) load('');
}

function start(layer) {
  alternate = null;
  error.value = false;
  cursor.value = null;
  draft.value = layer;
  vertices.value = [];
  future.value = [];
  tool.value = 'move';
  direction.value = 'paint';
  card.setData({ overframe: layer });
}

function minimumZoom(ratio, subject) {
  if (subject) return 10;
  const side = card.data.type === 'pendulum' ? 1205 : 1054;
  return Math.min(400, Math.ceil(side * Math.max(1, ratio) / 1394 * 100));
}
const minZoom = computed(() => draft.value ? minimumZoom(draft.value.ratio, draft.value.src) : 10);

function placement(ratio, subject, full) {
  // 底图铺满卡面，独立前景则对准插画窗，给竖向主体留出头顶空间。
  const zoom = subject ? Math.min(1.04, ratio * 1.24) : full ? Math.max(1, 2031 / 1394 * ratio) : 1.1;
  return {
    x: 0, y: full && !subject ? 256 : card.data.type === 'pendulum' ? 54 : 142,
    zoom: Math.min(400, Math.max(minimumZoom(ratio, subject), Math.ceil(zoom * 100 - 1e-8))) / 100,
  };
}

// 试用独立前景后切回原图，继续原来的构图、笔迹和撤销记录。
function useArtwork() {
  if (!savedArt) return load('');
  start(savedArt.layer);
  alternate = savedArt.alternate;
  future.value = savedArt.future;
  vertices.value = savedArt.vertices;
  tool.value = savedArt.tool;
  direction.value = savedArt.direction;
  savedArt = null;
  refresh();
}

async function load(src) {
  const id = ++request;
  loading.value = true;
  error.value = false;
  try {
    const url = src ? await readImage(src, 2400) : '';
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url || props.image;
    await img.decode();
    if (id !== request) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    if (ratio < 0.1 || ratio > 10 || (url && !/^data:image\/(png|webp);base64,/i.test(url))) throw new Error('Invalid artwork');
    if (url && draft.value && !draft.value.src) {
      savedArt = {
        layer: toRaw(draft.value), alternate, future: future.value,
        vertices: vertices.value, tool: tool.value, direction: direction.value,
      };
    }
    start({
      src: url, ratio, ...placement(ratio, url, true), full: true, enabled: true,
      frameOpacity: url ? 0 : 0.42, opacity: draft.value?.opacity ?? 0.82, strokes: [],
      edge: draft.value?.edge || 'original', softFrame: !url,
    });
  } catch {
    if (id === request) error.value = true;
  } finally {
    if (id === request) loading.value = false;
  }
}
function select(event) {
  const item = event.target.files[0];
  if (item) load(item);
  event.target.value = '';
}

function refresh() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = null;
    if (card && draft.value) card.drawOverframe(guide.value && tool.value !== 'move');
  });
}
function setTool(id) {
  if (id !== tool.value) completePolygon();
  tool.value = id;
  cursor.value = null;
  refresh();
}
function chooseMode(full) {
  const d = draft.value;
  if (d.full === full) return;
  completePolygon();
  // 两种模式的默认构图和笔迹用途不同，试用另一种再切回来仍可继续编辑。
  const current = { layer: toRaw(d), future: future.value };
  const next = alternate;
  start(next ? { ...next.layer, edge: d.edge } : {
    ...current.layer, ...placement(d.ratio, d.src, full), full, strokes: [], softFrame: full && !d.src,
  });
  if (next) future.value = next.future;
  alternate = current;
  if (!full && !next) setTool('brush');
}
function reset() {
  const d = draft.value;
  vertices.value = [];
  Object.assign(d, placement(d.ratio, d.src, d.full), { opacity: 0.82, frameOpacity: d.src ? 0 : 0.42 });
  setTool('move');
}

function bounds() {
  return overframeRect(draft.value, card.data.type === 'pendulum');
}
function move(x, y) {
  const d = draft.value;
  const r = bounds();
  const offset = (v, length, span, center) => {
    const start = Math.max(40 - length, Math.min(span - 40, v));
    return Math.round(Math.max(-6000, Math.min(6000, start + length / 2 - center)));
  };
  d.x = offset(x, r.width, 1394, 697);
  d.y = offset(y, r.height, 2031, 760);
  const clamped = bounds();
  d.x = Math.round(clamped.x + r.width / 2 - 697);
  d.y = Math.round(clamped.y + r.height / 2 - 760);
  refresh();
}
// 回到当前模式的构图中心，保留缩放和笔迹。
function center() {
  const d = draft.value;
  const { x, y } = placement(d.ratio, d.src, d.full);
  d.x = x;
  d.y = y;
  refresh();
}
function setOffset(axis, input) {
  const r = bounds();
  const value = input.valueAsNumber;
  if (Number.isFinite(value)) {
    move(axis === 'x' ? value + 697 - r.width / 2 : r.x, axis === 'y' ? value + 760 - r.height / 2 : r.y);
  }
  input.value = String(draft.value[axis]);
}
function zoom(value) {
  const d = draft.value;
  const before = bounds();
  d.zoom = value;
  const after = bounds();
  const factor = after.width / before.width;
  move(697 + (before.x - 697) * factor, 1015 + (before.y - 1015) * factor);
}
function nudge(dx, dy, event) {
  if (!draft.value || vertices.value.length) return;
  const r = bounds();
  const amount = event.shiftKey ? 10 : 1;
  move(r.x + dx * amount, r.y + dy * amount);
}

function position(event) {
  const box = stage.value.getBoundingClientRect();
  return { x: (event.clientX - box.left) * 1394 / box.width, y: (event.clientY - box.top) * 2031 / box.height };
}
function pointInArt(x, y, rect) {
  const unit = v => Math.round(v / rect.width * 10000) / 10000;
  return [unit(x - rect.x), unit(y - rect.y)];
}
function completePolygon() {
  const path = vertices.value;
  if (path.length >= 3) {
    const rect = bounds();
    const points = path.flatMap(([x, y]) => pointInArt(x, y, rect));
    draft.value.strokes.push({ points, polygon: true, erase: direction.value === 'erase' });
    future.value = [];
    refresh();
  }
  vertices.value = [];
}
function begin(event) {
  if (!draft.value || pointer || event.button !== 0) return;
  stage.value.focus();
  if (tool.value === 'polygon') {
    const { x, y } = position(event);
    const path = vertices.value;
    if (path.length >= 3 && Math.hypot(x - path[0][0], y - path[0][1]) < 24) completePolygon();
    else path.push([x, y]);
    return;
  }
  stage.value.setPointerCapture(event.pointerId);
  const rect = bounds();
  pointer = { ...position(event), rect, id: event.pointerId };
  if (tool.value !== 'move') {
    future.value = [];
    // 按住 Alt 临时反向，与画笔类工具的习惯一致，不必来回切方向。
    const erase = (direction.value === 'erase') !== event.altKey;
    pointer.stroke = { points: [], size: size.value / rect.width, erase };
    draft.value.strokes.push(pointer.stroke);
    drag(event);
  }
}
function drag(event) {
  const { x, y } = position(event);
  if (brushing.value) cursor.value = { left: x / 13.94 + '%', top: y / 20.31 + '%' };
  if (pointer?.id !== event.pointerId) return;
  const { stroke, rect } = pointer;
  if (!stroke) return move(rect.x + x - pointer.x, rect.y + y - pointer.y);
  const [u, v] = pointInArt(x, y, rect);
  const points = stroke.points;
  if (points.length && Math.hypot(points.at(-2) - u, points.at(-1) - v) * rect.width < 2) return;
  points.push(u, v);
  refresh();
}
function finish() {
  pointer = null;
}
function step(redo) {
  if (!draft.value || pointer) return;
  if (vertices.value.length) {
    if (!redo) vertices.value.pop();
    return;
  }
  const { strokes } = draft.value;
  const [from, to] = redo ? [future.value, strokes] : [strokes, future.value];
  if (from.length) to.push(from.pop());
  refresh();
}
function shortcut(event) {
  if (!draft.value || event.isComposing || event.target.closest?.('input[type=number], textarea, select')) return;
  const key = event.key.toLowerCase();
  if (event.ctrlKey || event.metaKey) {
    if (!['z', 'y'].includes(key)) return;
    event.preventDefault();
    step(key === 'y' || event.shiftKey);
    return;
  }
  if (event.altKey) return;
  if (['v', 'l', 'b'].includes(key)) {
    event.preventDefault();
    setTool({ v: 'move', l: 'polygon', b: 'brush' }[key]);
    direction.value = 'paint';
  } else if (key === 'e' && tool.value === 'brush') {
    event.preventDefault();
    direction.value = 'erase';
    refresh();
  } else if (brushing.value && (key === '[' || key === ']')) {
    event.preventDefault();
    size.value = Math.max(6, Math.min(340, size.value + (key === ']' ? 10 : -10)));
  } else if (key === 'enter' && event.target === stage.value && vertices.value.length >= 3) {
    event.preventDefault();
    completePolygon();
  } else if (key === 'escape' && vertices.value.length) {
    event.preventDefault();
    vertices.value = [];
  }
}
function apply() {
  completePolygon();
  emit('apply', structuredClone(toRaw(draft.value)));
  dialog.value.close();
}
onBeforeUnmount(dispose);
</script>

<style scoped>
.overframe-entry, .buttons, .actions, label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
.overframe-entry, .buttons { flex-wrap: wrap; }
.overframe-entry {
  flex-basis: 100%;
  justify-content: space-between;
  padding: 4px 6px 4px 10px;
  border-radius: 6px;
  background: var(--el-fill-color-light);
}
.overframe-dialog {
  padding: 0;
  width: min(860px, 96vw);
  max-width: 96vw;
  max-height: 94dvh;
  border: 0;
  border-radius: 12px;
  background: var(--el-bg-color);
  color: var(--el-text-color-primary);
  box-shadow: var(--el-box-shadow-dark);
}
.overframe-dialog::backdrop { background: #101c36aa; }
.layout { display: flex; align-items: center; gap: 24px; padding: 20px; }
.art-stage {
  position: relative;
  flex: 1;
  max-width: 53dvh;
  aspect-ratio: 1394 / 2031;
  margin: auto;
  overflow: hidden;
  background: var(--el-fill-color-light);
  outline-offset: 3px;
  touch-action: none;
  user-select: none;
  cursor: grab;
}
.art-stage:active { cursor: grabbing; }
.art-stage.painting { cursor: crosshair; }
.art-stage i {
  position: absolute;
  border: 1px solid #fff;
  box-shadow: 0 0 0 1px #182348;
  border-radius: 50%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.art-view { position: absolute; inset: 0; pointer-events: none; }
.art-view :deep(canvas) { width: 100% !important; height: 100% !important; }
.art-stage svg { position: absolute; inset: 0; width: 100%; pointer-events: none; }
.art-stage polygon { fill: #1677ff38; stroke: #fff; stroke-width: 4; stroke-dasharray: 14 7; }
.art-stage circle { fill: #1677ff; stroke: #fff; stroke-width: 3; }
.position { display: flex; gap: 12px; }
.position label { min-width: 0; flex: 1; }
.position .el-button { margin: 0; padding-inline: 6px; flex: none; }
.position input {
  width: 80px;
  padding: 5px 8px;
  border: 1px solid var(--el-border-color);
  border-radius: 5px;
  color: inherit;
  background: var(--el-bg-color);
}
.controls { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; width: 342px; }
.controls p { font-size: 13px; line-height: 1.6; margin: 0; color: var(--el-text-color-secondary); }
.buttons button:not(.el-button) {
  flex: 1;
  min-height: 32px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  padding: 6px 8px;
  background: var(--el-bg-color);
  color: inherit;
  cursor: pointer;
}
.buttons button[aria-pressed=true] {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border-color: var(--el-color-primary);
}
/* 出框范围是整层的前提，用浅底容器承载，把实心强调留给当前工具。 */
.modes {
  padding: 2px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: var(--el-fill-color-light);
}
.modes button:not(:hover) { background: transparent; }
.modes button[aria-pressed=true] { background: var(--el-bg-color); }
.toolbar, .note { display: flex; align-items: center; gap: 6px; }
.toolbar .tools { flex: 1; min-width: 0; }
.toolbar .icon.el-button {
  width: 30px;
  height: 32px;
  margin: 0;
  padding: 0;
}
.rule { height: 1px; margin: -4px 0; background: var(--el-border-color); }
/* 三条滑块的标签长短不一，用固定列宽让滑块左端与数值右端都对齐。 */
.controls > label {
  display: grid;
  grid-template-columns: 94px minmax(0, 1fr) 40px;
  gap: 8px;
  align-items: center;
}
.controls:lang(ja) > label { grid-template-columns: 106px minmax(0, 1fr) 40px; }
.note { gap: 8px; align-items: flex-start; }
.note .hint { flex: 1; font-size: 12px; }
.note .el-button { margin: -4px -6px 0 0; flex: none; }
/* 工具条：互斥模式放在一个描边容器里，选中项加主色描边，未选中保持透明。 */
.tools {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 4px;
  padding: 2px;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
}
.tools button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 32px;
  padding: 0 3px;
  border: 1px solid transparent;
  border-radius: 6px;
  color: inherit;
  background: transparent;
  font-size: 13px;
  cursor: pointer;
}
.tools button:hover { background: var(--el-fill-color-light); }
.tools button[aria-pressed=true] {
  color: var(--el-color-primary);
  border-color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
.tools svg {
  width: 16px;
  height: 16px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.tools kbd {
  padding: 1px 3px;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-lighter);
  font: inherit;
  font-size: 11px;
  line-height: 1.3;
}
.tools button[aria-pressed=true] kbd {
  color: var(--el-color-primary);
  border-color: var(--el-color-primary-light-5);
  background: var(--el-bg-color);
}
/* 工具选项固定在同一位置，切换工具只换内容，下面的滑块不再上下跳。 */
.options { display: grid; gap: 8px; align-content: center; min-height: 72px; }
.options .buttons { justify-content: flex-start; }
/* 涂出/擦除是笔刷方向，宽度按内容收，不与上方的出框模式抢同一视觉层级。 */
.options .buttons button { flex: 0 0 auto; min-width: 74px; padding-inline: 12px; }
.options .guide { margin-left: auto; }
.edge-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 20px;
  margin-bottom: 6px;
  font-size: 13px;
}
.edges {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 5px;
}
.edges button {
  display: grid;
  gap: 5px;
  padding: 5px 2px;
  font-size: 12px;
  color: inherit;
  background: transparent;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
}
.edges button:hover { border-color: var(--el-color-primary); }
.edges button[aria-pressed=true] {
  color: var(--el-color-primary-dark-2);
  border-color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
.edges i {
  height: 12px;
  border-radius: 3px;
  margin: 0 3px;
  box-shadow: inset 0 0 0 1px #0001;
}
.hint { min-height: 3.2em; }
label input { flex: 1; min-width: 0; accent-color: var(--el-color-primary); }
label input[type=checkbox] { flex: none; margin: 0; }
.edge-heading label, .guide { gap: 5px; cursor: pointer; font-size: 12px; }
output { font-variant-numeric: tabular-nums; width: 5ch; text-align: right; }
.actions { justify-content: flex-end; }
.actions .el-button, .buttons .el-button { margin: 0; }
.tools:not(:lang(zh)) kbd { display: none; }
@media (max-width: 690px) {
  .layout {
    flex-direction: column;
    box-sizing: border-box;
    max-height: 94dvh;
    padding: 12px;
    gap: 12px;
  }
  .art-stage { flex: none; width: min(100%, 26dvh); }
  .controls {
    width: 100%;
    flex: 0 1 auto;
    min-height: 0;
    grid-auto-rows: max-content;
    overflow-y: auto;
    scrollbar-width: thin;
    scroll-padding-bottom: 54px;
    gap: 10px;
  }
  .options { min-height: 0; }
  .actions {
    position: sticky;
    bottom: 0;
    padding-top: 8px;
    border-top: 1px solid var(--el-border-color-light);
    background: var(--el-bg-color);
  }
  .note .el-button { margin-right: 0; }
}
@media (max-width: 380px) {
  .tools kbd, .tools:not(:lang(zh)) svg { display: none; }
  .options .buttons button { min-width: 0; padding-inline: 8px; }
  .edges { gap: 3px; }
  .edges button { font-size: 11px; padding-inline: 0; }
}
</style>
