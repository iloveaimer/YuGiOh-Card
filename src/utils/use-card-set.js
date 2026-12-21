import { computed, ref, shallowRef, toRaw } from 'vue';
import { inspectCardSet, renameInSet } from './card-set.js';
import { moveItem, planBatch } from './set-tools.js';
import { t } from '@/i18n';
import { createClassicSet } from '@/assets/demo/classic-cards';
import { mistHarborCards } from '@/assets/demo/mist-harbor';
import yugiohDemo from '@/assets/demo/yugioh-demo';

// 保持编辑中的连接标记与示例、重置基准相互独立。
function copyCard(data) {
  return { ...data, arrowList: [...(data.arrowList || [])] };
}

function copyChoices(choices) {
  if (!choices) return undefined;
  return Object.fromEntries(Object.entries(choices).map(([type, fields]) => [type, { ...fields }]));
}

function createEntry(data, draft = {}) {
  return {
    ...draft, data: copyCard(data), baseline: copyCard(data),
    original: draft.original || '', baselineOriginal: draft.original || '',
    choices: copyChoices(draft.choices), baselineChoices: copyChoices(draft.choices),
  };
}

function blankCard(name) {
  return {
    ...yugiohDemo,
    name, package: '', password: '', image: '', cardType: 'effect',
    monsterType: '', level: 4, atk: 0, def: 0, description: '',
  };
}

// 仅活动卡挂载画布。其他卡保存数据和本次会话独有的裁切原图、检索记录。
export function useCardSet(formData, readDraft, loadDraft, getImageUrl) {
  const initial = createClassicSet(yugiohDemo, getImageUrl);
  const studio = ref(false);
  const title = ref(initial.title);
  const active = ref(0);
  const entries = shallowRef(initial.cards.map(card => createEntry(card)));
  const cards = computed(() => entries.value.map(({ data }, i) =>
    studio.value && active.value === i ? formData : data));
  const report = computed(() => inspectCardSet(cards.value));
  const snapshot = () => entries.value.map((draft, i) =>
    studio.value && active.value === i ? { ...draft, ...readDraft() } : draft);
  const lastRename = shallowRef(null);

  function leave() {
    entries.value = snapshot();
    studio.value = false;
  }

  function show(index) {
    active.value = index;
    loadDraft(entries.value[index]);
  }

  function select(index) {
    if (index === active.value) return;
    entries.value = snapshot();
    show(index);
  }

  function add(duplicate) {
    const current = readDraft();
    const base = duplicate ? current.data.name + ' · ' + t('copySuffix') : t('untitledCard');
    const used = new Set(cards.value.map(card => card.name));
    let name = base;
    for (let n = 2; used.has(name); n++) name = base + ' ' + n;
    const next = duplicate
      ? { ...current.data, name, package: '', password: '' }
      : blankCard(name);
    entries.value = [...snapshot(), createEntry(next, duplicate ? { original: current.original, choices: current.choices } : {})];
    lastRename.value = null;
    show(entries.value.length - 1);
  }

  function remove() {
    if (entries.value.length === 1) return;
    entries.value = entries.value.filter((_, i) => i !== active.value);
    lastRename.value = null;
    show(Math.min(active.value, entries.value.length - 1));
  }

  function open(project) {
    entries.value = project.cards.map(card => createEntry(card));
    title.value = project.title || t('untitledSet');
    lastRename.value = null;
    show(0);
  }

  function appendDraft(draft) {
    const current = snapshot();
    const base = draft.data.name?.trim() || t('untitledCard');
    const used = new Set(current.map(item => item.data.name?.trim()));
    let name = base;
    for (let n = 1; used.has(name); n++) name = base + ' · ' + t('copySuffix') + (n > 1 ? ' ' + n : '');
    const entry = createEntry({ ...draft.data, name }, draft);
    entries.value = [...current, entry];
    lastRename.value = null;
    active.value = current.length;
    if (studio.value) loadDraft(entry);
    return name;
  }

  function restoreSet(state) {
    entries.value = state.entries;
    title.value = state.title;
    active.value = state.active;
    lastRename.value = null;
  }

  function reorder(from, to) {
    const before = snapshot();
    const after = moveItem(before, from, to);
    if (after === before) return;
    // 移动的是完整草稿。仅调整当前下标，避免重建画布及清空正在进行的编辑。
    const positions = new Map(after.map((entry, i) => [entry, i]));
    const position = index => positions.get(before[index]);
    if (lastRename.value) {
      lastRename.value = lastRename.value.map(item => ({ ...item, index: position(item.index) }));
    }
    entries.value = after;
    active.value = position(active.value);
  }

  function batchEdit(options) {
    const drafts = snapshot();
    const { changes } = planBatch(drafts.map(item => item.data), options);
    for (const { index, patch } of changes) {
      const draft = drafts[index];
      drafts[index] = { ...draft, data: { ...draft.data, ...patch } };
    }
    entries.value = drafts;
    if (studio.value && changes.some(item => item.index === active.value)) show(active.value);
  }

  function loadClassicSet() {
    open(createClassicSet(yugiohDemo, getImageUrl));
  }

  function loadMistHarbor() {
    open({ title: '雾港航线', cards: mistHarborCards });
  }

  function newSet() {
    open({ cards: [blankCard(t('untitledCard'))] });
  }

  function reset() {
    const { baseline, baselineOriginal, baselineChoices } = entries.value[active.value];
    loadDraft({ data: copyCard(baseline), original: baselineOriginal, choices: copyChoices(baselineChoices) });
  }

  function markSaved() {
    entries.value = snapshot().map(draft => ({
      ...draft, baseline: copyCard(draft.data), baselineOriginal: draft.original,
      baselineChoices: copyChoices(draft.choices),
    }));
  }

  // 只记录改名涉及的字段。切换卡片和调整数值不影响撤销，也不会用旧快照覆盖新编辑。
  function rename(name, linked) {
    const before = snapshot();
    const next = renameInSet(before.map(item => item.data), active.value, name, linked);
    const changes = [];
    entries.value = before.map((draft, index) => {
      const data = next[index];
      for (const key of ['name', 'description', 'pendulumDescription']) {
        if (draft.data[key] !== data[key]) {
          changes.push({ index, key, from: draft.data[key], to: data[key] });
        }
      }
      return { ...draft, data };
    });
    lastRename.value = changes;
    show(active.value);
  }

  const canUndo = computed(() => !!lastRename.value?.length &&
    lastRename.value.every(({ index, key, to }) => cards.value[index][key] === to));

  function undo() {
    if (!canUndo.value) return;
    const list = snapshot().map(draft => ({ ...draft, data: { ...toRaw(draft.data) } }));
    for (const { index, key, from } of lastRename.value) list[index].data[key] = from;
    entries.value = list;
    lastRename.value = null;
    show(active.value);
  }

  return {
    studio, title, active, entries, cards, report, canUndo, leave, select, add, remove, open,
    newSet, loadClassicSet, loadMistHarbor, reset, markSaved, rename, undo,
    appendDraft, reorder, batchEdit, snapshot, restoreSet,
  };
}
