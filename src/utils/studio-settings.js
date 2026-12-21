import { onScopeDispose, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { defaultAccent, studioPalette, validAccent } from './studio-palette.js';

const storageKey = 'ygo-studio-preferences';
const defaults = { mode: 'light', color: defaultAccent, gotcha: true };
const settings = reactive({ ...defaults });
const stored = ref(true);

export function useStudioSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (['light', 'dark', 'system'].includes(saved?.mode)) settings.mode = saved.mode;
    if (validAccent(saved?.color)) settings.color = saved.color;
    if (typeof saved?.gotcha === 'boolean') settings.gotcha = saved.gotcha;
  } catch {
    stored.value = false;
  }

  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  function apply() {
    const dark = settings.mode === 'dark' || (settings.mode === 'system' && scheme.matches);
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    const palette = studioPalette(settings.color, dark);
    for (const [key, value] of Object.entries(palette)) {
      // 浅色默认主题沿用样式表预设的各级蓝色。
      if (!dark && settings.color === defaultAccent) root.style.removeProperty(key);
      else root.style.setProperty(key, value);
    }
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#151a23' : settings.color);
  }

  apply();
  scheme.addEventListener('change', apply);
  onScopeDispose(() => scheme.removeEventListener('change', apply));
  watch(settings, () => {
    apply();
    try {
      localStorage.setItem(storageKey, JSON.stringify(settings));
      stored.value = true;
    } catch {
      stored.value = false;
    }
  });

  return { settings, stored, reset: () => Object.assign(settings, defaults) };
}

export function showGotcha() {
  if (settings.gotcha) {
    ElMessage({ message: 'ガッチャ！', customClass: 'gotcha-toast', grouping: true, duration: 1350 });
  }
}
