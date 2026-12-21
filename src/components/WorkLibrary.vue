<template>
  <button
    class="shelf-button"
    type="button"
    :aria-label="t('localWorks')"
    :title="t(status)"
    @click="open"
  >
    <el-icon><Collection /></el-icon>
    <span>{{ t('localWorks') }}</span>
    <small :class="{ failed: status === 'autoFailed' }">{{ t(status) }}</small>
  </button>
  <dialog
    ref="dialog"
    class="shelf"
    :aria-label="t('localWorks')"
    @close="target = null"
  >
    <header>
      <h2>{{ t('localWorks') }}</h2>
      <button type="button" :aria-label="t('closePanel')" @click="dialog.close()"><el-icon><Close /></el-icon></button>
    </header>
    <p class="note">{{ t('localNote') }}</p>
    <template v-if="target">
      <h3>{{ target.title }}</h3>
      <p>{{ t(note) }}</p>
      <p v-if="action === 'workNewVersion'">{{ title }}</p>
      <footer>
        <el-button @click="target = null">{{ t('workCancel') }}</el-button>
        <el-button :type="action === 'workRemove' ? 'danger' : 'primary'" :loading="busy" @click="confirm">
          {{ t(action) }}
        </el-button>
      </footer>
    </template>
    <template v-else>
      <form class="save" @submit.prevent="run(save)">
        <input
          v-model="newTitle"
          required
          maxlength="120"
          :aria-label="t('workTitle')"
          :placeholder="t('workTitle')"
        >
        <input
          v-model="category"
          maxlength="48"
          :aria-label="t('workCategory')"
          :placeholder="t('workCategory')"
          list="work-categories"
        >
        <datalist id="work-categories"><option v-for="item in categories" :key="item" :value="item" /></datalist>
        <el-button native-type="submit" type="primary" :disabled="busy || !newTitle.trim()">{{ t('workSave') }}</el-button>
      </form>
      <div class="tabs">
        <button
          v-for="key in ['myWorks', 'recentDrafts']"
          :key="key"
          type="button"
          :aria-pressed="tab === key"
          @click="tab = key"
        >
          {{ t(key) }}
        </button>
      </div>
      <div class="filter">
        <input
          v-model="query"
          type="search"
          :aria-label="t('workSearch')"
          :placeholder="t('workSearch')"
        >
        <label v-if="tab === 'myWorks'"><input v-model="stars" type="checkbox"> {{ t('favoriteWorks') }}</label>
      </div>
      <p v-if="error" role="alert">{{ t('workFailed') }}</p>
      <p v-else-if="!filtered.length" class="empty">{{ t('emptyWorks') }}</p>
      <article v-for="item in filtered" :key="item.id">
        <div class="identity">
          <button
            v-if="item.kind !== 'auto'"
            type="button"
            :aria-label="t('workStar')"
            :aria-pressed="!!item.star"
            @click="run(() => updateWork(item.id, { star: !item.star }))"
          >
            <el-icon><StarFilled v-if="item.star" /><Star v-else /></el-icon>
          </button>
          <strong>{{ item.title }}</strong>
          <span>{{ item.category }}</span>
          <small>{{ t(item.kind === 'auto' ? 'recentDrafts' : item.kind === 'set' ? 'setMode' : 'singleMode') }}</small>
        </div>
        <div class="controls">
          <select v-model="chosen[item.id]" :aria-label="t('workVersions')">
            <option v-for="(version, index) in item.versions" :key="version.key" :value="version.key">
              {{ index + 1 }} · {{ new Date(version.updated).toLocaleString(uiLocale) }}
            </option>
          </select>
          <button type="button" @click="ask(item, 'workOpen')">{{ t('workOpen') }}</button>
          <button v-if="item.kind === kind" type="button" @click="ask(item, 'workNewVersion')">{{ t('workNewVersion') }}</button>
          <button v-if="item.kind !== 'auto'" type="button" @click="run(() => copy(item))">{{ t('workCopy') }}</button>
          <button
            type="button"
            :aria-label="t('workRemove')"
            :title="t('workRemove')"
            @click="ask(item, 'workRemove')"
          >
            <el-icon><Delete /></el-icon>
          </button>
        </div>
      </article>
    </template>
  </dialog>
</template>

<script setup>
import { computed, reactive, ref, shallowRef } from 'vue';
import { Close, Collection, Delete, Star, StarFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { t, useUiLocale } from '@/i18n';
import { listWorks, newWorkId, readVersion, saveWork, updateWork } from '@/utils/local-works';

const props = defineProps({
  title: { type: String, required: true },
  status: { type: String, required: true },
  kind: { type: String, required: true },
  capture: { type: Function, required: true },
  restore: { type: Function, required: true },
  flush: { type: Function, required: true },
});
const emit = defineEmits(['removed']);
const dialog = ref(null);
const uiLocale = useUiLocale();
const items = shallowRef([]);
const chosen = reactive({});
const newTitle = ref('');
const category = ref('');
const query = ref('');
const stars = ref(false);
const busy = ref(false);
const error = ref(false);
const tab = ref('myWorks');
const target = shallowRef(null);
const action = ref('');
const note = computed(() => action.value === 'workRemove' ? 'workDeleteNote'
  : action.value === 'workNewVersion' ? 'workVersionNote' : target.value.kind === 'auto' ? 'workRestoreNote' : 'workOpenNote');
const categories = computed(() => [...new Set(items.value.map(item => item.category).filter(Boolean))]);
const filtered = computed(() => items.value.filter(item => {
  if (item.kind === 'auto' ? tab.value !== 'recentDrafts' : tab.value !== 'myWorks' || (stars.value && !item.star)) return false;
  return [item.title, item.category].join(' ').toLowerCase().includes(query.value.trim().toLowerCase());
}));

async function run(operation) {
  if (busy.value) return;
  busy.value = true;
  error.value = false;
  try {
    await operation();
    items.value = await listWorks();
    for (const item of items.value) {
      if (!item.versions.some(v => v.key === chosen[item.id])) chosen[item.id] = item.versions[0].key;
    }
  } catch {
    error.value = true;
    ElMessage.error(t('workFailed'));
  } finally {
    busy.value = false;
  }
}

function open() {
  newTitle.value = props.title;
  category.value = query.value = '';
  tab.value = 'myWorks';
  stars.value = false;
  target.value = null;
  dialog.value.showModal();
  run(props.flush);
}

function ask(item, operation) {
  if (busy.value) return;
  target.value = item;
  action.value = operation;
}

async function save() {
  await saveWork({ id: newWorkId(), kind: props.kind, title: newTitle.value.trim(), category: category.value.trim() }, props.capture());
  query.value = '';
  tab.value = 'myWorks';
  stars.value = false;
  ElMessage.success(t('workSaved'));
}

async function selected(item) {
  const value = await readVersion(chosen[item.id]);
  if (!value) throw new Error('Missing version');
  return value;
}

async function copy(item) {
  await saveWork({
    id: newWorkId(), kind: item.kind, title: item.title + ' · ' + t('copySuffix'), category: item.category,
  }, await selected(item));
  stars.value = false;
  ElMessage.success(t('workSaved'));
}

function confirm() {
  const item = target.value;
  run(async () => {
    if (action.value === 'workRemove') {
      await updateWork(item.id, null);
      emit('removed', item.id);
    } else if (action.value === 'workNewVersion') {
      const record = await saveWork({ id: item.id, kind: props.kind, title: item.title }, props.capture());
      chosen[item.id] = record.versions[0].key;
      ElMessage.success(t('workSaved'));
    } else {
      const content = await selected(item);
      if (dialog.value.open && target.value === item) {
        props.restore(content);
        dialog.value.close();
      }
    }
    target.value = null;
  });
}
</script>

<style scoped lang="scss">
.shelf-button, .shelf button:not(.el-button) {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px;
  border: 0;
  background: transparent;
  font: inherit;
  color: var(--ink);
  cursor: pointer;
  border-radius: 6px;
  &:hover, &[aria-pressed=true] { background: var(--el-color-primary-light-9); color: var(--el-color-primary-dark-2); }
  .el-icon { font-size: 17px; }
}
.shelf-button {
  font-size: 13px;
  white-space: nowrap;
  small { color: var(--secondary-ink); font-size: 11px; }
  .failed { color: var(--el-color-danger); }
}
.shelf {
  padding: 22px;
  width: min(660px, 94vw);
  max-height: 88dvh;
  color: var(--ink);
  background: var(--el-bg-color);
  border: 1px solid var(--edge);
  border-radius: 14px;
  font-size: 14px;
  box-shadow: 0 18px 60px #13295836;
  &::backdrop { background: #06142c66; }
  header, footer, .filter, .controls, .tabs, .identity { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  header, .filter { justify-content: space-between; }
  footer { justify-content: flex-end; }
  h2 { margin: 0; font-size: 19px; }
  .note, .empty, small, .identity span { font-size: 13px; line-height: 1.6; color: var(--secondary-ink); }
  .empty { padding: 22px; text-align: center; }
  .save { display: grid; gap: 8px; grid-template-columns: 2fr 1fr auto; }
  input:not([type=checkbox]), select {
    border: 1px solid var(--edge);
    border-radius: 6px;
    padding: 8px;
    font: inherit;
    color: var(--ink);
    background: var(--el-bg-color);
    min-width: 0;
  }
  .tabs { margin: 20px 0 10px; }
  .filter { padding-bottom: 14px; }
  .filter input[type=search] { flex: 1; }
  article { border-top: 1px solid var(--edge); padding: 12px 0; }
  strong, h3 { overflow-wrap: anywhere; }
  small { margin-left: auto; }
  .controls { margin-top: 8px; gap: 3px; font-size: 12px; }
  .controls select { margin-right: auto; }
  .controls button:not(.el-button) { color: var(--el-color-primary-dark-2); }
}
@media (max-width: 1350px) {
  .shelf-button small:not(.failed) { display: none; }
}
@media (max-width: 1140px) {
  .shelf-button span, .shelf-button small { display: none; }
  .shelf-button:has(.failed) { color: var(--el-color-danger); }
}
@media (max-width: 600px) {
  .shelf { padding: 16px; }
  .shelf .save { grid-template-columns: 1fr 1fr; }
  .save .el-button { grid-column: 1 / -1; }
}
</style>
