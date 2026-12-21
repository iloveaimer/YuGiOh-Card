<template>
  <el-button size="small" :icon="Switch" @click="dialog.showModal()">
    {{ t('compareArt') }}
  </el-button>
  <dialog
    ref="dialog"
    class="compare-art"
    aria-labelledby="compare-art-heading"
    @close="clear"
  >
    <header>
      <h2 id="compare-art-heading">{{ t('compareArt') }}</h2>
      <el-button
        :icon="Close"
        text
        :aria-label="t('closePanel')"
        @click="dialog.close()"
      />
    </header>
    <div class="art-pair">
      <figure>
        <figcaption>{{ t('currentArt') }}</figcaption>
        <div><img :src="image" :alt="t('currentArt')"></div>
      </figure>
      <figure>
        <figcaption>{{ t(original && !alternative ? 'originalArt' : 'alternativeArt') }}</figcaption>
        <div>
          <img v-if="alternative || original" :src="alternative || original" :alt="t('alternativeArt')">
          <el-button v-else :icon="Plus" @click="input.click()">{{ t('pickAlternative') }}</el-button>
        </div>
      </figure>
    </div>
    <footer>
      <small :role="failed ? 'alert' : 'status'">{{ t(failed ? 'imageError' : 'previewOnly') }}</small>
      <input
        ref="input"
        type="file"
        accept="image/*"
        hidden
        @change="compare"
      >
      <el-button v-if="alternative || original" @click="input.click()">{{ t('pickAlternative') }}</el-button>
    </footer>
  </dialog>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue';
import { Close, Plus, Switch } from '@element-plus/icons-vue';
import { t } from '@/i18n';

defineProps({ image: { type: String, required: true }, original: String });
const input = ref(null);
const dialog = ref(null);
const alternative = ref('');
const failed = ref(false);
let request = 0;

function clear() {
  request++;
  if (alternative.value) URL.revokeObjectURL(alternative.value);
  alternative.value = '';
  failed.value = false;
}

async function compare(event) {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  const id = ++request;
  const src = URL.createObjectURL(file);
  try {
    const candidate = new Image();
    candidate.src = src;
    await candidate.decode();
    if (id !== request) return;
    clear();
    alternative.value = src;
  } catch {
    if (id === request) failed.value = true;
  } finally {
    if (alternative.value !== src) URL.revokeObjectURL(src);
  }
}

onBeforeUnmount(clear);
</script>

<style scoped lang="scss">
.compare-art {
  width: min(950px, 94vw);
  max-height: 94dvh;
  padding: clamp(12px, 3vw, 24px);
  color: var(--ink);
  border: 1px solid var(--edge);
  background: var(--el-bg-color);
  border-radius: 14px;
  box-shadow: var(--el-box-shadow-dark);
  &::backdrop { background: #0b192b88; }
  header, footer { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  h2 { font-size: 18px; margin: 0; }
  small { color: var(--secondary-ink); line-height: 1.5; }
  [role=alert] { color: var(--el-color-danger); }
  footer { flex-wrap: wrap; }
}
.art-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin: 16px 0;
  figure { margin: 0; }
  figcaption { font-weight: 600; font-size: 13px; margin-bottom: 8px; }
  figure > div {
    display: grid;
    place-items: center;
    background: var(--panel);
    height: min(60dvh, 43vw, 440px);
    border: 1px solid var(--edge);
    border-radius: 8px;
    overflow: hidden;
  }
  img { width: 100%; height: 100%; min-height: 0; object-fit: contain; }
}
@media (max-width: 580px) {
  .art-pair {
    grid-template-columns: 1fr;
    margin: 12px 0;
    gap: 12px;
    figure > div { height: 29dvh; }
  }
}
</style>
