<template>
  <nav v-if="!compact" class="section-nav" :aria-label="t('editSections')">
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
      v-for="{ id, icon } in groups"
      :key="id"
      type="button"
      :aria-controls="'section-' + id"
      :aria-current="active === id ? 'location' : undefined"
      @click="jumpTo(id)"
    >
      <el-icon><component :is="icon" /></el-icon>{{ t(id) }}
    </button>
  </nav>
  <div ref="panel" class="form-scroll" @scroll.passive="trackSection">
    <section
      v-for="{ id } in groups"
      v-show="$slots[id]"
      :id="'section-' + id"
      :key="id"
      :ref="el => sections[id] = el"
      :aria-label="t(id)"
      tabindex="-1"
    >
      <h3 v-if="!compact">{{ t(id) }}</h3>
      <slot :name="id" />
    </section>
    <slot />
  </div>
</template>

<script setup>
import { EditPen, Picture, Postcard, MagicStick, Top } from '@element-plus/icons-vue';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { t } from '@/i18n';

const props = defineProps({ compact: Boolean });
const groups = [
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

function jumpTo(id) {
  sections[id].focus({ preventScroll: true });
  sections[id].scrollIntoView({ block: 'start' });
  active.value = id;
}

// 宽屏滚动参数面板，手机上由整页滚动。
function trackSection() {
  if (props.compact) return;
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
      color: var(--el-color-primary);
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
