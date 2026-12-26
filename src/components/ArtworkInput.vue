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
        v-if="original"
        class="restore-image"
        size="small"
        :icon="RefreshLeft"
        @click="replace(original)"
      >
        {{ t('restoreImage') }}
      </el-button>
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
    <div v-if="variantPending" class="variant-loading">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>{{ t('artworkSearching') }}</span>
      <span class="variant-skeleton">
        <i v-for="n in 3" :key="n" />
      </span>
    </div>
    <p v-else-if="variantEmpty" class="variant-empty">{{ t('artworkEmpty') }}</p>
    <div v-if="variants.length && !variantEmpty" class="variant-strip" :aria-busy="variantPending">
      <button
        v-for="item in shownVariants"
        :key="item.url"
        type="button"
        class="variant-item"
        :disabled="variantPending || !loaded.get(item.url)"
        :class="{ active: item.url === image }"
        :aria-label="item.label"
        :aria-pressed="item.url === image"
        @click="replace(item.url)"
      >
        <img
          :src="item.url"
          :alt="item.label"
          loading="lazy"
          decoding="async"
          @load="loaded.set(item.url, true)"
          @error="loaded.set(item.url, false)"
        >
      </button>
    </div>
    <div
      class="image-actions"
      role="group"
      :aria-label="t('artwork')"
      @click.capture="pendingUrl && cancelLoad()"
    >
      <input
        ref="fileInput"
        hidden
        type="file"
        accept="image/*"
        @change="selectFile"
      >
      <el-button
        size="small"
        type="primary"
        :icon="Upload"
        @click="fileInput.click()"
      >
        {{ t('chooseImage') }}
      </el-button>
      <ArtworkCrop
        v-if="image"
        :key="revision"
        :src="original || image"
        :aspect="aspect"
        @apply="applyCrop"
      />
      <ArtworkCompare v-if="image" :image="image" :original="original" />
      <slot name="actions" />
    </div>
    <form class="image-url" @submit.prevent="loadUrl">
      <el-input
        v-model.trim="url"
        size="small"
        :aria-label="t('imageUrlPlaceholder')"
        :placeholder="t('imageUrlPlaceholder')"
        clearable
        @input="pendingUrl && cancelLoad()"
      />
      <el-button
        size="small"
        :icon="Link"
        native-type="submit"
        :loading="!!pendingUrl"
        :disabled="!url"
      >
        {{ t('confirm') }}
      </el-button>
    </form>
    <p class="image-hint">{{ t('imageHint') }}</p>
  </div>
</template>

<script setup>
import { Close, Link, Loading, Picture, RefreshLeft, Upload } from '@element-plus/icons-vue';
import { computed, onBeforeUnmount, reactive, ref, shallowRef } from 'vue';
import { ElMessage } from 'element-plus';
import ArtworkCompare from './ArtworkCompare.vue';
import ArtworkCrop from './ArtworkCrop.vue';
import { t } from '@/i18n';
import { normalizeImageUrl } from '@/utils/card-image.js';
import { readImage } from '@/utils/read-image.js';

const props = defineProps({
  aspect: Number,
  // 异画列表：index 0 为原版，其余为 ygotoken 的异画
  variants: { type: Array, default: () => [] },
});

// 未加载的候选保留图片节点供浏览器探测，只有加载成功才可点击。
const loaded = reactive(new Map());
const shownVariants = computed(() => props.variants.filter(item => loaded.get(item.url) !== false));
const alternates = computed(() => shownVariants.value.filter(item => item.index !== 0));
const variantPending = computed(() => alternates.value.length > 0 && !alternates.value.some(item => loaded.get(item.url)));
const variantEmpty = computed(() => props.variants.length > 1 && !alternates.value.length);
const image = defineModel('image', { type: String });
const original = defineModel('original', { type: String });
const emit = defineEmits(['change', 'pending']);
const url = ref('');
const pendingUrl = shallowRef(null);
const revision = ref(0);
const fileInput = ref(null);
let request = 0;

function cancelLoad() {
  request++;
  pendingUrl.value?.removeAttribute('src');
  pendingUrl.value = null;
}

function replace(src) {
  cancelLoad();
  if (src === image.value) return;
  url.value = '';
  revision.value++;
  original.value = '';
  image.value = src;
  emit('change');
}

function applyCrop(src) {
  cancelLoad();
  if (src === image.value) return;
  original.value ||= image.value;
  image.value = src;
  emit('change');
}

function sameArtwork(src, current) {
  if (!current) return false;
  if (src === current) return true;
  if (src.startsWith('data:') || current.startsWith('data:')) return false;
  try {
    return new URL(src, document.baseURI).href === new URL(normalizeImageUrl(current), document.baseURI).href;
  } catch {
    // 草稿里旧地址格式有误时仍然允许换图。
    return false;
  }
}

async function loadUrl() {
  if (!url.value || pendingUrl.value) return;
  cancelLoad();
  const id = request;
  const src = normalizeImageUrl(url.value);
  try {
    // 重新粘贴裁剪前的链接也保留构图，恢复原图有单独的按钮。
    if (sameArtwork(src, image.value) || sameArtwork(src, original.value)) {
      url.value = '';
      return;
    }
    emit('pending');
    // 按裁剪和出框画布的跨域要求解码，确认可用后再替换当前卡图和选区。
    const candidate = new Image();
    pendingUrl.value = candidate;
    candidate.crossOrigin = 'anonymous';
    candidate.src = src;
    await candidate.decode();
    if (!candidate.naturalWidth || !candidate.naturalHeight) throw new Error('Invalid image size');
    if (id === request) replace(src);
  } catch {
    if (id === request) ElMessage.error(t('imageError'));
  } finally {
    if (id === request) pendingUrl.value = null;
  }
}

async function loadFile(file) {
  if (!file) return;
  cancelLoad();
  emit('pending');
  const id = request;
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

defineExpose({ loadFile, cancelLoad });
onBeforeUnmount(cancelLoad);
</script>

<style scoped>
.artwork-input {
  container-type: inline-size;
}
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
.image-preview .restore-image {
  right: auto;
  left: 8px;
}
.variant-loading {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 8px 0 0;
  color: var(--el-color-primary);
  font-size: 12px;
}
.variant-skeleton {
  display: inline-flex;
  gap: 6px;
  margin-left: 2px;
}
.variant-skeleton i {
  width: 26px;
  height: 36px;
  border-radius: 4px;
  background: linear-gradient(90deg, var(--el-fill-color-light) 25%, var(--el-fill-color) 37%, var(--el-fill-color-light) 63%);
  background-size: 400% 100%;
  animation: variant-shimmer 1.4s ease infinite;
}
@keyframes variant-shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
.variant-empty, .image-hint {
  margin: 8px 0 0;
  color: var(--secondary-ink);
  font-size: 12px;
  line-height: 1.5;
}
.variant-strip {
  position: relative;
  display: flex;
  gap: 6px;
  margin-top: 8px;
  padding-bottom: 4px;
  overflow-x: auto;
}
.variant-item:disabled {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.variant-item {
  flex: none;
  width: 42px;
  height: 60px;
  padding: 0;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  background: var(--el-fill-color-light);
  cursor: pointer;
  overflow: hidden;
}
.variant-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.variant-item:hover { border-color: var(--el-color-primary); }
.variant-item.active {
  border-color: var(--el-color-primary);
  box-shadow: 0 0 0 1px var(--el-color-primary);
}
.image-actions, .image-url {
  gap: 6px;
  margin-top: 8px;
}
.image-actions {
  display: flex;
  flex-wrap: wrap;
}
.image-actions > :deep(.el-button) {
  flex: 1 1 0;
  margin: 0;
  padding-inline: 4px;
  transition-property: color, background-color, border-color;
}
.image-url {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.image-url .el-input { grid-column: span 3; }
.image-url .el-button { padding-inline: 4px; }
.image-actions > :deep(.el-button), .image-url > * {
  height: 32px;
  border-radius: 6px;
}
@container (max-width: 560px) {
  .image-actions:not(:lang(zh)) > :deep(.el-button) { flex-basis: calc(50% - 3px); }
}
@container (max-width: 339px) {
  .image-actions > :deep(.el-button) { flex-basis: calc(50% - 3px); }
}
@media (pointer: coarse) {
  .image-actions > :deep(.el-button), .image-url > * { height: 40px; }
}
</style>
