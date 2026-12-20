import { computed, ref, shallowRef, toRaw } from 'vue';
import { inspectCardSet, renameInSet } from './card-set.js';
import { t } from '@/i18n';
import { mistHarborCards } from '@/assets/demo/mist-harbor';
import yugiohDemo from '@/assets/demo/yugioh-demo';

function blankCard(name) {
  return {
    ...yugiohDemo,
    name, package: '', password: '', image: '', cardType: 'effect',
    monsterType: '', level: 4, atk: 0, def: 0, description: '',
  };
}

// 仅活动卡挂载画布。其他卡保存数据和本次会话独有的裁切原图、检索记录。
export function useCardSet(formData, readDraft, loadDraft) {
  const studio = ref(false);
  const title = ref('雾港航线');
  const active = ref(0);
  const entries = shallowRef(mistHarborCards.map(data => ({ data, baseline: data })));
  const cards = computed(() => entries.value.map(({ data }, i) =>
    studio.value && active.value === i ? formData : data));
  const report = computed(() => inspectCardSet(cards.value));
  const snapshot = () => entries.value.map((draft, i) =>
    active.value === i ? { ...readDraft(), baseline: draft.baseline } : draft);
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
    entries.value = [...snapshot(), { data: next, baseline: next, original: duplicate ? current.original : '' }];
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
    entries.value = project.cards.map(data => ({ data, baseline: data }));
    title.value = project.title || t('untitledSet');
    lastRename.value = null;
    show(0);
  }

  function newSet() {
    open({ cards: [blankCard(t('untitledCard'))] });
  }

  function reset() {
    loadDraft({ data: entries.value[active.value].baseline });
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

  return { studio, title, active, entries, cards, report, canUndo, leave, select, add, remove, open, newSet, reset, rename, undo };
}
