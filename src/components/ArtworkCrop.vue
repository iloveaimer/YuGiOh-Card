<template>
  <el-button
    size="small"
    :icon="Crop"
    :disabled="!src"
    aria-haspopup="dialog"
    @click="open"
  >
    {{ t('cropArtwork') }}
  </el-button>
  <dialog
    ref="dialog"
    class="crop-dialog"
    :aria-label="t('cropArtwork')"
    @keydown.stop
    @close="close"
  >
    <h2>{{ t('cropArtwork') }}</h2>
    <p v-if="failed" role="alert">{{ t('cropError') }}</p>
    <template v-else>
      <div
        class="crop-stage"
        :style="{ aspectRatio: aspect, maxWidth: `${54 * aspect}dvh` }"
        role="group"
        tabindex="0"
        autofocus
        :aria-label="t('cropHint')"
        @pointerdown="startDrag"
        @pointermove="drag"
        @lostpointercapture="pointer = null"
        @keydown.left.prevent="move($event.shiftKey ? -0.1 : -0.01, 0)"
        @keydown.right.prevent="move($event.shiftKey ? 0.1 : 0.01, 0)"
        @keydown.up.prevent="move(0, $event.shiftKey ? -0.1 : -0.01)"
        @keydown.down.prevent="move(0, $event.shiftKey ? 0.1 : 0.01)"
      >
        <img
          v-if="editing"
          ref="image"
          crossorigin="anonymous"
          :src="src"
          alt=""
          draggable="false"
          :style="previewStyle"
          @load="resize(saved?.zoom, saved)"
          @error="failed = true"
        >
        <span v-if="!crop" role="status">{{ t('cropLoading') }}</span>
      </div>
      <p>{{ t('cropHint') }}</p>
      <label class="crop-zoom">
        {{ t('cropZoom') }}
        <input
          type="range"
          :aria-label="t('cropZoom')"
          min="1"
          max="4"
          step="0.01"
          :disabled="!crop"
          :value="crop?.zoom ?? 1"
          @input="resize($event.target.valueAsNumber, crop)"
        >
        <span>{{ Math.round((crop?.zoom ?? 1) * 100) }}%</span>
      </label>
    </template>
    <div class="crop-actions">
      <template v-if="crop && !failed">
        <el-button text @click="resize(crop.zoom)">{{ t('cropCenter') }}</el-button>
        <el-button text @click="resize()">{{ t('cropReset') }}</el-button>
      </template>
      <el-button class="cancel" @click="dialog.close()">{{ t('cropCancel') }}</el-button>
      <el-button
        v-if="!failed"
        type="primary"
        :disabled="!crop"
        @click="apply"
      >
        {{ t('cropApply') }}
      </el-button>
    </div>
  </dialog>
</template>

<script setup>
import { Crop } from '@element-plus/icons-vue';
import { computed, ref } from 'vue';
import { t } from '@/i18n';
import { artworkCrop } from '@/utils/artwork-crop';

const props = defineProps({
  src: { type: String, required: true },
  aspect: { type: Number, default: 1 },
});
const emit = defineEmits(['apply']);
const dialog = ref(null);
const image = ref(null);
const editing = ref(false);
const failed = ref(false);
const crop = ref(null);
let saved;
let pointer;

const open = () => {
  editing.value = true;
  dialog.value.showModal();
};

const close = () => {
  editing.value = false;
  failed.value = false;
  crop.value = null;
};

const resize = (zoom, center) => {
  if (!image.value?.naturalWidth || !image.value.naturalHeight) {
    failed.value = true;
    return;
  }
  crop.value = artworkCrop(image.value, props.aspect, zoom, center);
};

// 预览直接移动原图，确认后才编码，避免在拖动时反复重采样。
const previewStyle = computed(() => {
  if (!crop.value) return { visibility: 'hidden' };
  const { x, y, width, height } = crop.value;
  return {
    width: `${image.value.naturalWidth / width * 100}%`,
    left: `${-x / width * 100}%`,
    top: `${-y / height * 100}%`,
  };
});

const move = (dx, dy) => {
  if (!crop.value) return;
  const { cx, cy, width, height, zoom } = crop.value;
  resize(zoom, { cx: cx - dx * width, cy: cy - dy * height });
};

const startDrag = event => {
  if (!crop.value || !event.isPrimary || event.button !== 0) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  pointer = { x: event.clientX, y: event.clientY };
};

const drag = event => {
  const stage = event.currentTarget;
  if (!pointer || !event.isPrimary || !stage.hasPointerCapture(event.pointerId)) return;
  move((event.clientX - pointer.x) / stage.clientWidth, (event.clientY - pointer.y) / stage.clientHeight);
  pointer = { x: event.clientX, y: event.clientY };
};

const apply = () => {
  const { x, y, width, height, outputWidth, outputHeight } = crop.value;
  let url;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(image.value, x, y, width, height, 0, 0, outputWidth, outputHeight);
    url = canvas.toDataURL('image/webp', 0.96);
    if (!url.startsWith('data:image/')) throw new Error('Failed to encode artwork');
  } catch {
    failed.value = true;
    return;
  }
  saved = crop.value;
  dialog.value.close();
  emit('apply', url);
};
</script>

<style scoped>
.crop-dialog {
  width: min(460px, 94vw);
  max-height: 94dvh;
  padding: clamp(12px, 4vw, 20px);
  border: 0;
  border-radius: 12px;
  color: var(--el-text-color-regular);
  box-shadow: var(--el-box-shadow-dark);
}

.crop-dialog::backdrop { background: #14284688; }
.crop-dialog h2 {
  margin: 0 0 16px;
  font-size: 16px;
  color: #1a2b46;
}
.crop-dialog p {
  margin: 10px 0;
  line-height: 1.5;
  font-size: 13px;
}

.crop-stage {
  position: relative;
  margin: auto;
  width: 100%;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #edf1f7;
  touch-action: none;
  user-select: none;
  cursor: grab;
}
.crop-stage:active { cursor: grabbing; }
.crop-stage:focus-visible { outline: 2px solid var(--el-color-primary); }
.crop-stage img {
  position: absolute;
  pointer-events: none;
  max-width: none;
}
.crop-stage::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, transparent calc(100% - 1px), #fff6 0) 0 0 / 33.3333% 100%,
    linear-gradient(transparent calc(100% - 1px), #fff6 0) 0 0 / 100% 33.3333%;
}

.crop-zoom, .crop-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.crop-zoom input {
  flex: 1;
  min-width: 0;
  accent-color: var(--el-color-primary);
  cursor: pointer;
}
.crop-zoom span {
  text-align: right;
  min-width: 5ch;
  font-variant-numeric: tabular-nums;
}
.crop-actions {
  flex-wrap: wrap;
  margin-top: 16px;
}
.crop-actions .el-button {
  margin: 0;
  padding-inline: 10px;
}
.crop-actions .cancel { margin-left: auto; }
</style>
