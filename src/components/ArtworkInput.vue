<template>
  <div class="artwork-input">
    <div class="image-preview">
      <img
        v-if="image"
        :alt="t('image')"
        :src="image"
        @error="ElMessage.warning(t('imageError'))"
      >
      <el-icon v-else :size="32"><Picture /></el-icon>
      <el-button
        v-if="image"
        size="small"
        type="danger"
        circle
        :icon="Close"
        :aria-label="t('removeImage')"
        @click="replace('')"
      />
    </div>
    <p>{{ t('imageHint') }}</p>
    <div class="image-actions">
      <input
        ref="fileInput"
        hidden
        type="file"
        accept="image/*"
        @change="selectFile"
      >
      <el-button size="small" :icon="Upload" @click="fileInput.click()">{{ t('chooseImage') }}</el-button>
      <ArtworkCrop
        v-if="image"
        :key="revision"
        :src="original || image"
        :aspect="aspect"
        @apply="applyCrop"
      />
      <ArtworkCompare v-if="image" :image="image" :original="original" />
      <el-button
        v-if="original"
        size="small"
        text
        @click="replace(original)"
      >
        {{ t('restoreImage') }}
      </el-button>
    </div>
    <form class="image-actions" @submit.prevent="url && replace(url)">
      <el-input
        v-model.trim="url"
        size="small"
        :aria-label="t('imageUrlPlaceholder')"
        :placeholder="t('imageUrlPlaceholder')"
        clearable
      />
      <el-button
        size="small"
        :icon="Link"
        native-type="submit"
        :disabled="!url"
      >
        {{ t('confirm') }}
      </el-button>
    </form>
  </div>
</template>

<script setup>
import { Close, Link, Picture, Upload } from '@element-plus/icons-vue';
import { onBeforeUnmount, ref } from 'vue';
import { ElMessage } from 'element-plus';
import ArtworkCompare from './ArtworkCompare.vue';
import ArtworkCrop from './ArtworkCrop.vue';
import { t } from '@/i18n';

defineProps({ aspect: Number });
const image = defineModel('image', { type: String });
const original = defineModel('original', { type: String });
const emit = defineEmits(['change', 'pending']);
const url = ref('');
const revision = ref(0);
const fileInput = ref(null);
let request = 0;

// 保留轻量图片原始数据。大图解码后缩小，限制 JSON 和草稿占用。
async function readImage(file) {
  if (!file.type.startsWith('image/')) throw new TypeError('Expected an image');
  const src = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    if (!longest) throw new TypeError('Invalid image size');
    if (file.size <= 400 * 1024 && longest <= 2400) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
    const scale = Math.min(1, 1600 / longest);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.95);
  } finally {
    URL.revokeObjectURL(src);
  }
}

function replace(src) {
  request++;
  revision.value++;
  original.value = '';
  image.value = src;
  url.value = '';
  emit('change');
}

function applyCrop(src) {
  request++;
  original.value ||= image.value;
  image.value = src;
  emit('change');
}

async function loadFile(file) {
  if (!file) return;
  emit('pending');
  const id = ++request;
  try {
    const src = await readImage(file);
    if (id === request) replace(src);
  } catch {
    if (id === request) ElMessage.error(t('imageError'));
  }
}

function selectFile(event) {
  loadFile(event.target.files[0]);
  event.target.value = '';
}

defineExpose({ loadFile });
onBeforeUnmount(() => { request++; });
</script>

<style scoped>
.image-preview {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 82px;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-placeholder);
  border: 1px dashed var(--el-border-color-darker);
  border-radius: 8px;
  overflow: hidden;
}
.image-preview img {
  max-width: 100%;
  max-height: 168px;
  object-fit: contain;
}
.image-preview .el-button {
  position: absolute;
  top: 8px;
  right: 8px;
}
.artwork-input p {
  margin: 6px 0 12px;
  color: var(--secondary-ink);
  font-size: 12px;
  line-height: 1.5;
}
.image-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.image-actions .el-input { flex: 1; }
.image-actions > :deep(.el-button) { margin-left: 0; }
</style>
