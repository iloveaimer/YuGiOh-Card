<template>
  <button
    type="button"
    class="settings-button"
    :aria-label="t('studioSettings')"
    :title="t('studioSettings')"
    aria-haspopup="dialog"
    @click="dialog.showModal()"
  >
    <el-icon :size="18"><Setting /></el-icon>
  </button>
  <dialog
    ref="dialog"
    class="studio-settings"
    aria-labelledby="studio-settings-heading"
  >
    <div class="settings-header">
      <h2 id="studio-settings-heading">{{ t('studioSettings') }}</h2>
      <el-button
        :icon="Close"
        :aria-label="t('closePanel')"
        text
        @click="dialog.close()"
      />
    </div>
    <fieldset>
      <legend>{{ t('interfaceMode') }}</legend>
      <div class="theme-modes">
        <label v-for="mode in modes" :key="mode.value">
          <input v-model="settings.mode" type="radio" :value="mode.value">
          <span><el-icon><component :is="mode.icon" /></el-icon>{{ t(mode.label) }}</span>
        </label>
      </div>
    </fieldset>
    <fieldset>
      <legend>{{ t('interfaceAccent') }}</legend>
      <div class="theme-colors">
        <button
          v-for="color in colors"
          :key="color"
          type="button"
          :aria-label="color"
          :aria-pressed="settings.color === color"
          :style="{ backgroundColor: color }"
          @click="settings.color = color"
        >
          <el-icon v-if="settings.color === color"><Check /></el-icon>
        </button>
        <label class="custom-color" :title="t('pickAccent')">
          <input v-model="settings.color" type="color" :aria-label="t('pickAccent')">
          <span>{{ settings.color.toUpperCase() }}</span>
        </label>
      </div>
    </fieldset>
    <div class="celebration">
      <label for="export-cheer">
        {{ t('exportCheer') }}
        <small>{{ t('exportCheerHint') }}</small>
      </label>
      <el-switch id="export-cheer" v-model="settings.gotcha" :aria-label="t('exportCheer')" />
    </div>
    <div class="settings-footer">
      <small role="status">{{ t(stored ? 'settingsSaved' : 'settingsTemporary') }}</small>
      <el-button size="small" @click="reset">{{ t('resetPreferences') }}</el-button>
    </div>
  </dialog>
</template>

<script setup>
import { ref } from 'vue';
import { Check, Close, Monitor, Moon, Setting, Sunny } from '@element-plus/icons-vue';
import 'element-plus/theme-chalk/dark/css-vars.css';
import { t } from '@/i18n';
import { useStudioSettings } from '@/utils/studio-settings';
import { defaultAccent } from '@/utils/studio-palette';

const { settings, stored, reset } = useStudioSettings();
const dialog = ref(null);
const modes = [
  { value: 'light', label: 'modeLight', icon: Sunny },
  { value: 'dark', label: 'modeDark', icon: Moon },
  { value: 'system', label: 'modeSystem', icon: Monitor },
];
const colors = [defaultAccent, '#6849ce', '#c53772', '#cc510e', '#008679'];
</script>

<style scoped lang="scss">
.settings-button {
  color: var(--secondary-ink);
  background: none;
  border: 0;
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 32px;
  padding: 0;
  border-radius: 6px;
  cursor: pointer;
  &:hover { color: var(--el-color-primary-dark-2); background: var(--el-color-primary-light-9); }
}

.studio-settings {
  width: min(416px, 94vw);
  max-height: 92dvh;
  border-radius: 16px;
  padding: clamp(14px, 4vw, 24px);
  border: 1px solid var(--edge);
  box-shadow: 0 16px 70px #101b3238;
  color: var(--ink);
  background: var(--el-bg-color);
  &::backdrop { background: #0b192b77; }
  fieldset { padding: 0; margin: 20px 0; border: 0; min-width: 0; }
  legend, .celebration label { padding: 0; font-size: 14px; font-weight: 600; }
  legend { margin: 0 0 10px; }
  label, button { cursor: pointer; }
  h2 { font-size: 18px; margin: 0; }
  small { font-size: 12px; line-height: 1.5; color: var(--secondary-ink); font-weight: 400; }
}
.settings-header, .settings-footer, .celebration, .theme-colors {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.settings-header .el-button { padding-inline: 8px; }
.settings-footer {
  margin-top: 22px;
  border-top: 1px solid var(--edge);
  padding-top: 16px;
}
.celebration small { display: block; margin-top: 4px; }
.theme-modes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  label { position: relative; }
  span {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 38px;
    border: 1px solid var(--edge);
    border-radius: 8px;
    font-size: 13px;
  }
  input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  input:checked + span {
    background: var(--el-color-primary-light-9);
    color: var(--el-color-primary-dark-2);
    border-color: var(--el-color-primary);
    font-weight: 600;
  }
  input:focus-visible + span { outline: 2px solid var(--el-color-primary); outline-offset: 2px; }
}
.theme-colors {
  flex-wrap: wrap;
  button {
    border-radius: 50%;
    display: grid;
    place-items: center;
    color: white;
    padding: 0;
    width: 28px;
    height: 28px;
    border: 0;
    &[aria-pressed=true] { outline: 2px solid var(--el-color-primary-dark-2); outline-offset: 2px; }
  }
  button:focus-visible { box-shadow: 0 0 0 5px var(--el-color-primary-light-7); }
}
.custom-color {
  display: flex;
  align-items: center;
  border: 1px solid var(--edge);
  gap: 6px;
  padding: 4px 7px;
  font: 12px/1.4 ui-monospace, monospace;
  border-radius: 6px;
  input { width: 24px; height: 24px; border: 0; padding: 0; background: none; cursor: pointer; }
}
@media (max-width: 400px) {
  .theme-modes span { flex-direction: column; gap: 4px; height: 54px; }
  .theme-colors { justify-content: flex-start; gap: 12px; }
}
</style>
