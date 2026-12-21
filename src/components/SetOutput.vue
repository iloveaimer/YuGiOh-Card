<template>
  <div class="set-output">
    <div class="output-actions">
      <el-button :disabled="busy" :icon="Folder" @click="submit('zip')">{{ t('setZip') }}</el-button>
      <el-button
        :disabled="busy"
        :icon="Printer"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        {{ t('printLayout') }}
      </el-button>
    </div>
    <div v-if="expanded" class="print-settings">
      <div class="sheet-tools">
        <b>59 × 86 mm</b>
        <label>
          <input v-model="cropMarks" type="checkbox">
          {{ t('cropMarks') }}
        </label>
      </div>
      <svg
        :viewBox="`0 0 ${sheet.width} ${sheet.height}`"
        role="img"
        :aria-label="t('sheetPreview')"
      >
        <g v-for="slot in slots" :key="slot.index">
          <title>{{ cards[slot.index].name }}</title>
          <rect
            :x="slot.x"
            :y="slot.y"
            :width="cardSize.width"
            :height="cardSize.height"
            fill="#e7edf5"
          />
          <image
            v-if="previews[slot.index]"
            :href="previews[slot.index]"
            :x="slot.x"
            :y="slot.y"
            :width="cardSize.width"
            :height="cardSize.height"
          />
          <text
            v-else
            :x="slot.x + cardSize.width / 2"
            :y="slot.y + cardSize.height / 2"
            text-anchor="middle"
            font-size="10"
            fill="#536681"
          >{{ slot.index + 1 }}</text>
          <line
            v-for="([x1, y1, x2, y2], i) in slot.marks"
            :key="i"
            :x1="x1"
            :y1="y1"
            :x2="x2"
            :y2="y2"
            stroke="#000"
            stroke-width="0.5"
          />
        </g>
      </svg>
      <div v-if="pages > 1" class="page-picker">
        <el-button
          size="small"
          :disabled="page === 0"
          :icon="ArrowLeft"
          :aria-label="t('sheetPrev')"
          @click="page--"
        />
        <span aria-live="polite">{{ page + 1 }} / {{ pages }}</span>
        <el-button
          size="small"
          :disabled="page + 1 >= pages"
          :icon="ArrowRight"
          :aria-label="t('sheetNext')"
          @click="page++"
        />
      </div>
      <small v-if="failed" role="alert">{{ t('sheetError') }}</small>
      <small>{{ t('sheetHint') }}</small>
      <div class="output-actions">
        <el-button :disabled="busy" @click="submit('print')">{{ t('printSheets') }}</el-button>
        <el-button type="primary" :disabled="busy" @click="submit('pdf')">{{ t('pdfSheets') }}</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ArrowLeft, ArrowRight, Folder, Printer } from '@element-plus/icons-vue';
import { computed, ref, watch } from 'vue';
import { t } from '@/i18n';
import { cardSize, cardsPerPage, printSlot, sheet } from '@/utils/print-layout';

const props = defineProps({
  busy: Boolean,
  cards: { type: Array, required: true },
  renderPreview: { type: Function, required: true },
});
const emit = defineEmits(['output']);
const expanded = ref(false);
const cropMarks = ref(true);
const page = ref(0);
const pages = computed(() => Math.ceil(props.cards.length / cardsPerPage));
const start = computed(() => page.value * cardsPerPage);
const slots = computed(() => props.cards.slice(start.value, start.value + cardsPerPage).map((_, i) => ({
  index: start.value + i, ...printSlot(i, cropMarks.value),
})));
const previews = ref({});
const failed = ref(false);

// 仅渲染当前页，翻页或关闭对话框时停止队列并释放预览图。
watch([expanded, page], async ([open], _, onCleanup) => {
  if (!open) return;
  const urls = {};
  let stopped = false;
  onCleanup(() => {
    stopped = true;
    Object.values(urls).forEach(url => URL.revokeObjectURL(url));
  });
  failed.value = false;
  previews.value = {};
  for (const { index } of slots.value) {
    try {
      const image = await props.renderPreview(props.cards[index]);
      if (stopped) return;
      urls[index] = URL.createObjectURL(image);
      previews.value[index] = urls[index];
    } catch {
      if (stopped) return;
      failed.value = true;
    }
  }
});

function submit(format) {
  emit('output', { format, cropMarks: cropMarks.value });
}
</script>

<style scoped lang="scss">
.set-output, .print-settings { display: grid; gap: 12px; min-width: 0; }
.output-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  .el-button {
    margin: 0;
    padding: 7px 4px;
    min-height: 34px;
    height: auto;
    white-space: normal;
    line-height: 1.25;
  }
}
.print-settings {
  padding: 12px;
  border-radius: 8px;
  background: var(--panel);
  box-shadow: inset 0 0 0 1px var(--edge);
  font-size: 13px;
  svg {
    width: min(100%, 230px, 27vh);
    justify-self: center;
    background: white;
    box-shadow: 0 2px 10px #14284622;
  }
  small { font-size: 12px; line-height: 1.6; color: var(--secondary-ink); }
  .sheet-tools, .sheet-tools label, .page-picker {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .page-picker { justify-content: center; }
  .sheet-tools {
    flex-wrap: wrap;
    justify-content: space-between;
    label { gap: 4px; cursor: pointer; }
    input { accent-color: var(--el-color-primary); }
  }
}
</style>
