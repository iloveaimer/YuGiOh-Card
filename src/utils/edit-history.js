// 快照复用未修改的卡片、图像字符串；不在每次按键时序列化整套数据。
function sameFields(a, b) {
  if (a === b) return true;
  if (!a || !b || Object.keys(a).length !== Object.keys(b).length) return false;
  return Object.keys(a).every(key => {
    const value = a[key];
    return value === b[key] || (Array.isArray(value) && Array.isArray(b[key]) &&
      value.length === b[key].length && value.every((item, i) => item === b[key][i]));
  });
}

function sameDraft(a, b) {
  return a === b || (a.original === b.original && sameFields(a.data, b.data));
}

function sameContent(a, b) {
  if (a.entries) {
    return a.title === b.title && a.entries.length === b.entries.length &&
      a.entries.every((draft, i) => sameDraft(draft, b.entries[i]));
  }
  return sameDraft(a, b);
}

export function createHistory(initial, limit = 40) {
  const past = [];
  const future = [];
  let present = initial;
  let lastGroup;
  let lastTime;
  return {
    get canUndo() { return !!past.length; },
    get canRedo() { return !!future.length; },
    record(next, group, time = Date.now()) {
      if (sameContent(present, next)) {
        if (present.active !== next.active) lastGroup = null;
        present = next;
        return false;
      }
      if (!group || lastGroup !== group || time - lastTime > 550) {
        past.push(present);
        if (past.length > limit) past.shift();
      }
      lastGroup = group;
      lastTime = time;
      present = next;
      future.length = 0;
      return true;
    },
    move(redo) {
      const [from, to] = redo ? [future, past] : [past, future];
      if (!from.length) return;
      to.push(present);
      lastGroup = null;
      present = from.pop();
      return present;
    },
  };
}

// 只记上次切出时的专属选项，不把这些界面状态写进导出的卡片。
export function rememberType(data, memory, next) {
  const choices = { ...memory, [data.type]: { icon: data.icon, rare: data.rare } };
  return { choices, target: choices[next] };
}
