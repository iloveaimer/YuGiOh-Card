<template>
  <nav
    v-if="!compact"
    class="section-nav"
    :class="{ contextual: studio }"
    :aria-label="t('editSections')"
  >
    <button
      type="button"
      class="to-preview"
      :aria-label="t('backToPreview')"
      :title="t('backToPreview')"
      @click="scrollToPreview"
    >
      <el-icon><Top /></el-icon>
    </button>
    <button
      v-for="{ id, icon, label } in groups"
      :key="id"
      type="button"
      :aria-controls="'section-' + id"
      :aria-current="active === id ? 'location' : undefined"
      @click="jumpTo(id)"
    >
      <el-icon><component :is="icon" /></el-icon>{{ t(label || id) }}
    </button>
  </nav>
  <div ref="panel" class="form-scroll" @scroll.passive="trackSection">
    <section
      v-for="{ id, label } in groups"
      v-show="$slots[id] && (!studio || id === active)"
      :id="'section-' + id"
      :key="id"
      :ref="el => sections[id] = el"
      :aria-label="t(label || id)"
      tabindex="-1"
    >
      <h3 v-if="!compact && !studio">{{ t(id) }}</h3>
      <slot v-if="id === 'basics' && !studio" name="lookup" />
      <slot :name="id" />
      <slot v-if="id === (studio ? 'basics' : 'textStyle')" name="effects" />
      <slot v-if="id === 'textStyle'" name="typography" />
      <details v-if="studio && id === 'basics'" class="lookup">
        <summary>{{ t('lookupTitle') }}</summary>
        <slot name="lookup" />
      </details>
    </section>
    <slot />
  </div>
</template>

<script setup>
import { EditPen, Picture, Postcard, MagicStick, Top } from '@element-plus/icons-vue';
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { t } from '@/i18n';

const props = defineProps({ compact: Boolean, studio: Boolean });
const groups = props.studio ? [
  { id: 'basics', icon: Postcard, label: 'canvasTab' },
  { id: 'textStyle', icon: EditPen, label: 'textTab' },
  { id: 'artwork', icon: Picture, label: 'artTab' },
  { id: 'decoration', icon: MagicStick, label: 'finishTab' },
] : [
  { id: 'basics', icon: Postcard },
  { id: 'artwork', icon: Picture },
  { id: 'textStyle', icon: EditPen },
  { id: 'decoration', icon: MagicStick },
];
const panel = ref(null);
const active = ref('basics');
const sections = {};

function scrollToPreview() {
  window.scrollTo({ top: 0 });
}

async function jumpTo(id) {
  active.value = id;
  await nextTick();
  sections[id].focus({ preventScroll: true });
  sections[id].scrollIntoView({ block: 'start' });
}

async function focusField(field) {
  const group = field === 'image' ? 'artwork' :
    (!props.studio && ['description', 'pendulumDescription'].includes(field)) ? 'textStyle' : 'basics';
  active.value = group;
  await nextTick();
  let selector = '#card-' + (field === 'description' ? 'effect' : field);
  if (field === 'image') selector = '.image-actions button';
  if (field === 'icon' || field === 'attribute') selector += ' .selected input';
  const element = sections[group]?.querySelector(selector);
  if (!element) return;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: 'center', inline: 'nearest' });
  return element;
}

defineExpose({ focusField });

// 宽屏滚动参数面板，手机上由整页滚动。
function trackSection() {
  if (props.compact || props.studio) return;
  const el = panel.value;
  const mobile = el.scrollHeight <= el.clientHeight;
  const scroller = mobile ? document.scrollingElement : el;
  const top = mobile ? 44 : el.getBoundingClientRect().top;
  const last = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
  active.value = groups.findLast(({ id }) =>
    last || sections[id]?.getBoundingClientRect().top <= top + 22)?.id || 'basics';
}

onMounted(() => window.addEventListener('scroll', trackSection, { passive: true }));
onBeforeUnmount(() => window.removeEventListener('scroll', trackSection));
</script>

<style lang="scss" scoped>
.section-nav {
  display: flex;
  flex: none;
  background: white;
  border-bottom: 1px solid var(--el-border-color-light);

  button {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 0 2px;
    height: 42px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: transparent;
    color: #57677f;
    cursor: pointer;
    font-size: 13px;

    .el-icon { font-size: 16px; }
    &:hover { background: var(--el-color-primary-light-9); }
    &[aria-current] {
      color: var(--el-color-primary-dark-2);
      font-weight: 600;
      border-color: currentColor;
    }
  }

  .to-preview { display: none; }
}

.form-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px 20px;
  scrollbar-width: thin;
  scrollbar-color: #cdd6e3 transparent;
}

.contextual {
  border-color: var(--edge);
  button {
    height: 50px;
    color: var(--secondary-ink);
    &[aria-current] { background: var(--el-color-primary-light-9); }
  }
  & + .form-scroll section { border: 0; margin: 0; padding-top: 20px; }
}

.lookup {
  border-top: 1px solid var(--edge);
  margin-top: 18px;
  summary { cursor: pointer; padding: 14px 0; color: var(--el-color-primary-dark-2); font-weight: 500; font-size: 13px; }
}

section {
  padding-top: 16px;
  outline: none;

  & + section {
    margin-top: 16px;
    border-top: 1px solid var(--el-border-color-light);
  }
}

h3 {
  margin: 0 0 14px;
  color: #263954;
  font-size: 14px;
  font-weight: 600;
}

@media (max-width: 900px) {
  .section-nav {
    position: sticky;
    top: 0;
    z-index: 5;
    .to-preview {
      display: flex;
      flex: 0 0 38px;
      color: var(--el-color-primary-dark-2);
      border-right: 1px solid var(--el-border-color-light);
    }
  }
  .form-scroll { overflow: visible; }
  section { scroll-margin-top: 44px; }
}

@media (max-width: 640px) {
  .form-scroll { padding-inline: 12px; }
}

@media (max-width: 380px) {
  .section-nav button:not(.to-preview) .el-icon { display: none; }
}
</style>
