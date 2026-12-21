import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { createHistory } from './edit-history.js';
import { listWorks, newWorkId, readVersion, saveWork } from './local-works.js';
import { t } from '@/i18n';

// 同一页的五个模板各自撤销，套卡用一个时间线，让联动改名、排序等整套操作一步还原。
export function useWorkspace({ sources, context, current, workspace, apply, title, restore }) {
  const history = new Map();
  const revision = ref(0);
  const available = key => computed(() => {
    void revision.value;
    return !!history.get(context.value)?.[key];
  });
  const canBack = available('canUndo');
  const canForward = available('canRedo');
  const status = ref('autoReady');
  const resume = shallowRef(null);
  let session = newWorkId();
  let dirty = false;
  let timer;
  let seq = 0;
  let started = false;
  let wasEdited = false;

  async function flush() {
    clearTimeout(timer);
    if (!dirty) return;
    const write = ++seq;
    dirty = false;
    try {
      await saveWork({ id: session, kind: 'auto', title: title.value }, workspace());
      if (write === seq && !dirty) status.value = 'autoSaved';
    } catch {
      if (write === seq) {
        dirty = true;
        status.value = 'autoFailed';
      }
    }
  }

  function schedule() {
    wasEdited = true;
    dirty = true;
    resume.value = null;
    status.value = 'autoSaving';
    clearTimeout(timer);
    timer = setTimeout(flush, 350);
  }

  function capture() {
    if (!started) return;
    const id = context.value;
    const item = current();
    const stack = history.get(id);
    const focused = document.activeElement;
    const grouping = focused?.matches('input:not([type=radio]):not([type=checkbox]),textarea') ? focused : null;
    const changed = stack?.record(item, grouping);
    if (!stack) history.set(id, createHistory(item));
    if (changed || wasEdited) schedule();
    revision.value++;
  }

  watch(sources, capture, { flush: 'post' });

  function move(redo) {
    const target = history.get(context.value)?.move(redo);
    if (!target) return;
    apply(target);
    schedule();
    revision.value++;
  }

  function rememberContext(key, item) {
    if (!history.has(key)) history.set(key, createHistory(item));
  }

  // 打开卡库作品时保留刚离开的自动草稿。整页恢复后不能撤销到其他会话。
  function startSession(wholeWorkspace) {
    flush();
    session = newWorkId();
    if (wholeWorkspace) history.clear();
  }

  async function resumeLast() {
    if (!resume.value) return;
    const record = resume.value;
    try {
      const value = await readVersion(record.versions[0].key);
      if (record !== resume.value) return;
      if (!value) throw new Error('Missing draft');
      restore(value);
      resume.value = null;
      schedule();
    } catch {
      ElMessage.error(t('workFailed'));
    }
  }

  function visibilityChanged() {
    if (document.visibilityState === 'hidden') flush();
  }

  onMounted(async () => {
    started = true;
    capture();
    document.addEventListener('visibilitychange', visibilityChanged);
    window.addEventListener('pagehide', flush);
    try {
      const items = await listWorks();
      if (!wasEdited) resume.value = items.find(item => item.kind === 'auto') || null;
    } catch {
      status.value = 'autoFailed';
    }
  });
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', visibilityChanged);
    window.removeEventListener('pagehide', flush);
    flush();
  });

  return { move, canBack, canForward, status, resume, resumeLast, rememberContext, flush, schedule, startSession };
}
