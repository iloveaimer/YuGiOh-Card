<template>
  <div class="effect-input">
    <el-input
      ref="input"
      v-model="text"
      v-bind="$attrs"
      type="textarea"
      clearable
      @input="emit('input', $event)"
    />
    <div class="symbols" role="group" :aria-label="t('insertSymbol')">
      <button
        v-for="symbol in symbols"
        :key="symbol"
        type="button"
        :aria-controls="$attrs.id"
        :aria-label="symbolLabel(symbol)"
        :title="symbolLabel(symbol)"
        @mousedown.prevent
        @click="insert(symbol)"
      >
        {{ symbol }}
      </button>
    </div>
    <small v-if="fittedZoom" class="fit-note">
      {{ t('fittedText').replace('{size}', Math.round(fittedZoom * 100) + '%') }}
      <span v-if="fittedZoom < 0.6">{{ t('denseTextHint') }}</span>
    </small>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { t } from '@/i18n';

defineOptions({ inheritAttrs: false });
defineProps({ fittedZoom: Number });
const text = defineModel({ type: String });
const emit = defineEmits(['input']);
const input = ref(null);
const symbols = ['①', '②', '③', '④', '⑤', '●', '「」', '【】'];
const symbolLabel = symbol => `${t(symbol.length === 2 ? 'wrapSelection' : 'insertSymbol')} ${symbol}`;

function insert(symbol) {
  const { textarea, isComposing } = input.value;
  if (!textarea || isComposing) return;
  const { selectionStart: start, selectionEnd: end, value } = textarea;
  const [open, close] = symbol;
  const replacement = close ? open + value.slice(start, end) + close : open;
  textarea.focus({ preventScroll: true });
  textarea.setRangeText(replacement, start, end, 'end');
  // 空选区插入成对符号后可以直接在中间打字。
  if (close && start === end) textarea.setSelectionRange(start + 1, start + 1);
  text.value = textarea.value;
  emit('input', textarea.value);
}
</script>

<style scoped>
.effect-input {
  width: 100%;
}

.fit-note {
  display: block;
  margin-top: 6px;
  color: var(--secondary-ink);
  line-height: 1.5;
  font-size: 12px;
}

.symbols {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 6px;
}

.symbols button {
  min-width: 26px;
  height: 28px;
  padding: 0 4px;
  font-size: 14px;
  color: var(--el-text-color-regular);
  background: var(--el-fill-color-light);
  border: 0;
  border-radius: 4px;
  cursor: pointer;
}

.symbols button:hover,
.symbols button:focus-visible {
  color: var(--el-color-primary-dark-2);
  background: var(--el-color-primary-light-9);
}
</style>
