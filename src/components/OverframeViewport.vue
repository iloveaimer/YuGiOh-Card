<template>
  <div class="preview">
    <div
      ref="viewport"
      class="viewport"
      :class="{ panning: canPan }"
      @wheel="wheel"
      @pointerdown.capture="startPan"
      @pointermove.capture="pan"
      @lostpointercapture="endPan"
      @keydown.space.prevent="space = true"
      @keyup.space="space = false"
      @focusout="space = false"
    >
      <div class="surface" :style="{ transform: `translate(${x * 100}%, ${y * 100}%) scale(${scale})` }">
        <slot :scale="scale" :panning="canPan" />
      </div>
    </div>
    <div class="view-tools" role="group" :aria-label="t('artViewZoom')">
      <span>{{ t('artViewZoom') }}</span>
      <button
        type="button"
        :aria-label="t('zoomOut')"
        :disabled="scale === 1"
        @click="zoom(scale - 0.5)"
      >
        <el-icon><Minus /></el-icon>
      </button>
      <button
        type="button"
        :title="t('artViewFit')"
        :aria-label="t('artViewFit')"
        @click="reset"
      >
        {{ scale * 100 }}%
      </button>
      <button
        type="button"
        :aria-label="t('zoomIn')"
        :disabled="scale === 4"
        @click="zoom(scale + 0.5)"
      >
        <el-icon><Plus /></el-icon>
      </button>
      <button
        type="button"
        :aria-pressed="panMode"
        :title="t('artViewPanHint')"
        :disabled="scale === 1"
        @click="panMode = !panMode"
      >
        <el-icon><Rank /></el-icon>{{ t('artViewPan') }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { Minus, Plus, Rank } from '@element-plus/icons-vue';
import { computed, ref, watch } from 'vue';
import { t } from '@/i18n';

const props = defineProps({ tool: String, active: Boolean });
const viewport = ref(null);
const scale = ref(1);
const x = ref(0);
const y = ref(0);
const space = ref(false);
const panMode = ref(false);
const drag = ref(null);
const canPan = computed(() => scale.value > 1 && (panMode.value || space.value || !!drag.value));

// 用视窗的宽高作单位，横竖屏切换后仍看着同一块插画。视图变换不写入卡片。
function place(left, top) {
  const clamp = value => Math.min(0, Math.max(1 - scale.value, value));
  x.value = clamp(left);
  y.value = clamp(top);
}
function zoom(next, u = 0.5, v = 0.5) {
  if (drag.value) return;
  const factor = next / scale.value;
  scale.value = next;
  place(u + (x.value - u) * factor, v + (y.value - v) * factor);
  if (next === 1) panMode.value = false;
}
function wheel(event) {
  if (event.ctrlKey || event.metaKey || !event.deltaY) return;
  event.preventDefault();
  if (event.buttons) return;
  const box = viewport.value.getBoundingClientRect();
  const next = Math.max(1, Math.min(4, scale.value - Math.sign(event.deltaY) * 0.5));
  zoom(next, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
}
function startPan(event) {
  if (scale.value === 1 || (!canPan.value && event.button !== 1)) return;
  event.preventDefault();
  event.stopPropagation();
  if (drag.value) return;
  viewport.value.setPointerCapture(event.pointerId);
  drag.value = { id: event.pointerId, left: x.value, top: y.value, x: event.clientX, y: event.clientY };
}
function pan(event) {
  const start = drag.value;
  if (start?.id !== event.pointerId) return;
  event.stopPropagation();
  const dx = (event.clientX - start.x) / viewport.value.clientWidth;
  const dy = (event.clientY - start.y) / viewport.value.clientHeight;
  place(start.left + dx, start.top + dy);
}
function endPan(event) {
  if (drag.value?.id === event.pointerId) drag.value = null;
}
function reset() {
  drag.value = null;
  space.value = false;
  zoom(1);
}
watch(() => props.active, reset);
watch(() => props.tool, () => { panMode.value = false; });
</script>

<style scoped>
.preview {
  flex: 1;
  min-width: 0;
  max-width: 53dvh;
  margin: auto;
}
.viewport {
  aspect-ratio: 1394 / 2031;
  overflow: hidden;
  touch-action: none;
  user-select: none;
}
.viewport:focus-within { outline: 2px solid var(--el-color-primary); outline-offset: 2px; }
.surface { height: 100%; transform-origin: 0 0; }
.panning { cursor: grab; }
.panning:active { cursor: grabbing; }
.panning .surface { pointer-events: none; }
.view-tools {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 8px;
  gap: 2px;
}
.view-tools span { color: var(--el-text-color-secondary); font-size: 12px; margin-right: 4px; }
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 30px;
  min-width: 30px;
  gap: 4px;
  border: 0;
  padding: 0 6px;
  border-radius: 5px;
  background: transparent;
  font: inherit;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--el-text-color-regular);
  cursor: pointer;
  white-space: nowrap;
}
button:last-child { margin-left: 6px; }
button:hover:enabled, button[aria-pressed=true] {
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}
button:disabled { color: var(--el-text-color-disabled); cursor: default; }
@media (max-width: 690px) {
  .preview { flex: none; width: 100%; max-width: none; }
  .viewport { width: min(100%, 25dvh); margin: auto; }
  .view-tools { margin-top: 4px; }
}
@media (max-width: 380px) {
  .view-tools span { display: none; }
}
</style>
