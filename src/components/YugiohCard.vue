<template>
  <div
    class="yugioh-card-container"
    :class="{ studio }"
    :lang="uiLocale"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <div v-if="dragging" class="drop-overlay">
      <el-icon :size="32"><Upload /></el-icon>
      {{ t('dropImage') }}
    </div>
    <header class="param-header">
      <h1 :title="t('productInfo')">
        <img
          src="/studio.svg?v=2"
          width="30"
          height="30"
          alt=""
        >
        {{ t('studioName') }}
        <span>Yu-Gi-Oh!</span>
      </h1>
      <div class="mode-switch">
        <button type="button" :aria-pressed="!studio" @click="switchMode(false)">
          <el-icon><Postcard /></el-icon>{{ t('singleMode') }}
        </button>
        <button type="button" :aria-pressed="studio" @click="switchMode(true)">
          <el-icon><Collection /></el-icon>{{ t('setMode') }}
        </button>
      </div>
      <div class="toolbar-spacer" />
      <div class="history-actions">
        <button
          type="button"
          :disabled="!canBack"
          :aria-label="t('undoEdit')"
          :title="t('undoEdit') + ' (Ctrl / ⌘ + Z)'"
          @click="move(false)"
        >
          <el-icon><RefreshLeft /></el-icon>
        </button>
        <button
          type="button"
          :disabled="!canForward"
          :aria-label="t('redoEdit')"
          :title="t('redoEdit') + ' (Ctrl / ⌘ + Shift + Z)'"
          @click="move(true)"
        >
          <el-icon><RefreshRight /></el-icon>
        </button>
      </div>
      <WorkLibrary
        :title="workTitle"
        :kind="studio ? 'set' : form.card"
        :status="status"
        :capture="captureWork"
        :restore="restoreWork"
        :flush="flush"
        @removed="clearResume"
      />
      <el-button
        v-if="!studio && isYugioh"
        class="push-set"
        :icon="DocumentAdd"
        :title="setTitle"
        @click="pushSet"
      >
        {{ t('pushSet') }}
      </el-button>
      <div v-if="studio" class="set-file-actions">
        <input
          ref="setInput"
          type="file"
          accept=".json,application/json"
          hidden
          @change="readProject"
        >
        <el-button
          class="new-set"
          :icon="DocumentAdd"
          :aria-label="t('newSet')"
          :title="t('newSet')"
          @click="library.show('create')"
        >
          {{ t('newSet') }}
        </el-button>
        <el-button :icon="FolderOpened" :title="t('openSet')" @click="setInput.click()">{{ t('openSet') }}</el-button>
        <el-button
          :icon="Download"
          :title="t('setHint') + ' (Ctrl / ⌘ + S)'"
          aria-keyshortcuts="Control+S Meta+S"
          @click="saveProject"
        >
          {{ t('saveSet') }}
        </el-button>
      </div>
      <StudioSettings />
      <el-dropdown trigger="click" @command="onUiLangChange">
        <el-button class="locale-button" :aria-label="t('language')" text>
          <el-icon style="margin-right: 2px;">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <!-- 地球+经纬线，国际通用语言切换图标 -->
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              />
              <ellipse
                cx="12"
                cy="12"
                rx="4"
                ry="9"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              />
              <line
                x1="3"
                y1="12"
                x2="21"
                y2="12"
                stroke="currentColor"
                stroke-width="1.5"
              />
              <path
                d="M3 12 Q12 6 21 12"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              />
              <path
                d="M3 12 Q12 18 21 12"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              />
            </svg>
          </el-icon>
          <span class="language-label">{{ uiLocale === 'zh-CN' ? '简体中文' : uiLocale === 'ja-JP' ? '日本語' : 'EN' }}</span>
          <el-icon><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="zh-CN" :disabled="uiLocale === 'zh-CN'">简体中文</el-dropdown-item>
            <el-dropdown-item command="en-US" :disabled="uiLocale === 'en-US'">English</el-dropdown-item>
            <el-dropdown-item command="ja-JP" :disabled="uiLocale === 'ja-JP'">日本語</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </header>
    <div v-if="resume" class="restore-card">
      <span>{{ resume.title }}</span>
      <el-button size="small" type="primary" @click="resumeLast">{{ t('continueWork') }}</el-button>
      <el-button
        size="small"
        text
        :icon="Close"
        :aria-label="t('closePanel')"
        @click="resume = null"
      />
    </div>
    <div class="main-row">
      <SetLibrary
        v-if="studio"
        ref="library"
        v-model:title="setTitle"
        :cards="setCards"
        :active="setIndex"
        :report="report"
        :busy="batchLoading || exporting"
        :templates="cardTypeOptions"
        :render-preview="renderPrintPreview"
        :scale="exportScale"
        :project="pendingProject"
        :can-undo="canUndo"
        @select="selectCard"
        @add="addCard"
        @remove="removeCard"
        @open="openProject"
        @create="newSet"
        @dismiss="pendingProject = undefined"
        @rename="renameCard"
        @undo="undoRename"
        @locate="locateReference"
        @batch="exportSet"
        @files="pickBatchFiles"
        @classic="loadClassicSet"
        @harbor="loadMistHarbor"
        @reorder="reorder"
        @batch-edit="batchEdit"
        @output="outputSet"
      />
      <!-- 卡面预览 -->
      <div class="card-preview">
        <div v-if="previousCard" class="restore-card" role="status">
          <span>{{ previousCard.data.name || t('untitledCard') }}</span>
          <el-button size="small" :icon="RefreshLeft" @click="loadDraft(previousCard)">
            {{ t('undoReplace') }}
          </el-button>
          <el-button
            size="small"
            text
            :icon="Close"
            :aria-label="t('closePanel')"
            @click="previousCard = null"
          />
        </div>
        <div ref="preview" class="card-canvas" :aria-label="t('clickEdit')">
          <div class="card-view">
            <div ref="card" />
            <CardHotspots :template-id="form.card" :data="formData" @select="editField" />
          </div>
        </div>
        <div class="preview-toolbar">
          <div class="zoom-controls">
            <el-button-group>
              <el-button
                size="small"
                :icon="ZoomOut"
                :aria-label="t('zoomOut')"
                :title="t('zoomOut')"
                @click="adjustZoom(-0.1)"
              />
              <el-button
                size="small"
                class="zoom-text"
                :aria-label="t('resetZoom')"
                :title="t('resetZoom')"
                @click="resetZoom"
              >
                {{ Math.round(previewScale * 100) }}%
                <el-icon><RefreshRight /></el-icon>
              </el-button>
              <el-button
                size="small"
                :icon="ZoomIn"
                :aria-label="t('zoomIn')"
                :title="t('zoomIn')"
                @click="adjustZoom(0.1)"
              />
            </el-button-group>
            <span
              v-if="pngSize"
              class="png-size"
              :class="{ limited: pngSize.downscaled }"
              :title="pngSize.downscaled ? t('exportLimit') : t('exportScaleTitle')"
              aria-live="polite"
            >
              <el-icon v-if="pngSize.downscaled" :aria-label="t('exportLimit')"><Warning /></el-icon>
              {{ pngSize.width }} × {{ pngSize.height }} px
            </span>
          </div>
          <div class="action-toolbar" :class="{ compact: !showCardAttr, single: !studio }">
            <el-tooltip v-if="showCardAttr" :content="t('randomTip')" placement="top">
              <el-button
                size="small"
                :icon="Coin"
                :loading="searchSource === 'random'"
                @click="search('random')"
              >
                {{ t('randomOne') }}
              </el-button>
            </el-tooltip>
            <el-tooltip v-if="showCardAttr" :content="t('phoneticTip')" placement="top">
              <el-button size="small" :icon="Reading" @click="autoPhonetic">{{ t('phonetic') }}</el-button>
            </el-tooltip>
            <el-tooltip :content="t('importTip')" placement="top">
              <el-button size="small" :icon="Upload" @click="importData">{{ t('import') }}</el-button>
            </el-tooltip>
            <el-tooltip :content="t('exportTip')" placement="top">
              <el-button size="small" :icon="Download" @click="exportData">{{ t('export') }}</el-button>
            </el-tooltip>
            <el-tooltip v-if="studio" :content="t('batchExportTip')" placement="top">
              <el-button
                size="small"
                :icon="Files"
                :loading="batchLoading"
                :disabled="exporting"
                @click="library.show('batch')"
              >
                {{ progress || t('batchExport') }}
              </el-button>
            </el-tooltip>
            <input
              ref="batchInput"
              type="file"
              accept=".json,application/json"
              multiple
              hidden
              @change="onBatchFiles"
            >
            <el-tooltip :content="t(studio ? 'resetSetTip' : 'resetTip')" placement="top">
              <el-button size="small" :icon="RefreshLeft" @click="resetCard">{{ t('reset') }}</el-button>
            </el-tooltip>
          </div>
          <div class="export-controls">
            <el-select
              v-model="exportScale"
              size="small"
              style="width: 70px"
              :aria-label="t('exportScaleTitle')"
              :title="t('exportScaleTitle')"
            >
              <el-option :value="0.5" label="0.5x" />
              <el-option :value="1" label="1x" />
              <el-option :value="2" label="2x" />
              <el-option :value="3" label="3x" />
              <el-option :value="4" label="4x" />
              <el-option :value="5" label="5x" />
            </el-select>
            <el-button
              size="small"
              type="primary"
              :icon="PictureFilled"
              :title="t('exportImage') + (studio ? ' (Ctrl / ⌘ + Shift + S)' : ' (Ctrl / ⌘ + S)')"
              :aria-keyshortcuts="studio ? 'Control+Shift+S Meta+Shift+S' : 'Control+S Meta+S'"
              :loading="exporting"
              :disabled="batchLoading"
              @click="exportImage"
            >
              {{ t('exportImage') }}
            </el-button>
          </div>
        </div>
      </div>

      <!-- 右侧：参数面板 -->
      <div class="param-panel" :lang="uiLocale">
        <!-- 顶部：卡片类型切换 -->
        <div v-if="!studio" class="card-type-bar">
          <div
            v-for="opt in cardTypeOptions"
            :key="opt.value"
            class="card-type-item"
            :class="{ active: form.card === opt.value }"
            role="button"
            tabindex="0"
            :aria-pressed="form.card === opt.value"
            @click="changeCard(opt.value)"
            @keydown.enter.prevent="changeCard(opt.value)"
            @keydown.space.prevent="changeCard(opt.value)"
          >
            {{ opt.label }}
          </div>
        </div>

        <EditorSections
          :key="studio ? 'studio' : form.card"
          ref="editor"
          :studio="studio"
          :compact="!showCardAttr"
        >
          <template v-if="showCardAttr" #lookup>
            <div v-if="showCardAttr" class="field">
              <label class="field-label" for="card-password">{{ t('password') }}</label>
              <div class="password-row">
                <el-input
                  id="card-password"
                  v-model="formData.password"
                  size="default"
                  :placeholder="t('passwordPlaceholder')"
                  clearable
                  @input="scheduleUpdate()"
                  @keyup.enter="!$event.isComposing && search('password')"
                />
                <el-button
                  type="primary"
                  size="default"
                  :loading="searchSource === 'password'"
                  @click="search('password')"
                >
                  {{ t('search') }}
                </el-button>
              </div>
            </div>
            <div v-if="showCardAttr" class="field">
              <label class="field-label" for="card-translatedName">{{ t('translatedName') }}</label>
              <el-select
                id="card-translatedName"
                v-model="nameSource"
                size="default"
                style="width: 100%"
                @change="cancelSearch"
              >
                <el-option :label="t('nameSourceCN')" value="cn" />
                <el-option :label="t('nameSourceSC')" value="sc" />
                <el-option :label="t('nameSourceMD')" value="md" />
                <el-option :label="t('nameSourceNWBBS')" value="nwbbs" />
                <el-option :label="t('nameSourceCNOCG')" value="cnocg" />
              </el-select>
            </div>

            <div v-if="showCardAttr" class="field field-search">
              <label class="field-label" for="card-nameSearch">{{ t('nameSearch') }}</label>
              <div class="password-row">
                <el-input
                  id="card-nameSearch"
                  v-model="nameSearchKeyword"
                  size="default"
                  :placeholder="t('nameSearchPlaceholder')"
                  clearable
                  @input="cancelSearch"
                  @keyup.enter="!$event.isComposing && search('name')"
                />
                <el-button
                  type="primary"
                  size="default"
                  :loading="searchSource === 'name'"
                  @click="search('name')"
                >
                  {{ t('search') }}
                </el-button>
                <div v-if="matches.length" class="search-matches">
                  <div class="matches-header">
                    <span role="status">{{ t('pickResult') }} ({{ matches.length }})</span>
                    <el-button
                      text
                      :icon="Close"
                      :aria-label="t('dismissResults')"
                      @click="cancelSearch"
                    />
                  </div>
                  <div class="matches-list">
                    <button
                      v-for="item in matches"
                      :key="item.password"
                      :title="item.name"
                      type="button"
                      @click="search('name', item.password)"
                    >
                      <span class="match-name">{{ item.name }}</span>
                      <span class="match-code">{{ item.password }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <template #basics>
            <button
              v-if="studio"
              class="set-card-name"
              type="button"
              @click="library.show('rename')"
            >
              <strong>{{ formData.name || t('untitledCard') }}</strong>
              <span><el-icon><Link /></el-icon>{{ t('renameCard') }}</span>
            </button>
            <!-- 语言 -->
            <div v-if="showCardAttr" class="field">
              <label class="field-label" for="card-language">{{ t('language') }}</label>
              <el-select
                id="card-language"
                v-model="formData.language"
                size="default"
                style="width: 100%"
                @change="changeLanguage"
              >
                <el-option :label="t('langSC')" value="sc" />
                <el-option v-if="!isRushDuel" :label="t('langTC')" value="tc" />
                <el-option :label="t('langJP')" value="jp" />
                <el-option v-if="!isRushDuel" :label="t('langKR')" value="kr" />
                <el-option v-if="!isRushDuel" :label="t('langEN')" value="en" />
                <el-option v-if="!isRushDuel" :label="t('langAstral')" value="astral" />
              </el-select>
            </div>

            <!-- 卡名 -->
            <div v-if="showCardAttr && !studio" class="field">
              <label class="field-label" for="card-name">{{ t('name') }}</label>
              <el-input
                id="card-name"
                v-model="formData.name"
                size="default"
                :placeholder="t('namePlaceholder')"
                clearable
                @input="scheduleUpdate()"
              />
            </div>

            <!-- 类型 -->
            <div v-if="showCardAttr" class="field">
              <label class="field-label">{{ t('type') }}</label>
              <el-radio-group
                :model-value="formData.type"
                class="type-buttons"
                :aria-label="t('type')"
                @update:model-value="setCardType"
              >
                <el-radio-button
                  v-for="opt in cardTypeChoices"
                  :key="opt.value"
                  :value="opt.value"
                >
                  <img
                    v-if="opt.value === 'spell' || opt.value === 'trap'"
                    :src="attributeImage(opt.value)"
                    alt=""
                  >
                  {{ opt.label }}
                </el-radio-button>
              </el-radio-group>
            </div>

            <!-- 怪兽类型 -->
            <div v-if="showMonsterType" class="field">
              <label class="field-label" for="card-cardType">{{ t('cardType') }}</label>
              <el-select
                id="card-cardType"
                v-model="formData.cardType"
                size="default"
                style="width: 100%"
                @change="updateCard"
              >
                <el-option :label="t('normal')" value="normal" />
                <el-option :label="t('effect')" value="effect" />
                <el-option :label="t('ritual')" value="ritual" />
                <el-option :label="t('fusion')" value="fusion" />
                <template v-if="isYugiohSeries2">
                  <el-option :label="t('skyDragon')" value="sky-dragon" />
                  <el-option :label="t('tormentor')" value="tormentor" />
                  <el-option :label="t('wingedDragon')" value="winged-dragon" />
                </template>
                <template v-else-if="isYugioh">
                  <el-option :label="t('synchro')" value="synchro" />
                  <el-option :label="t('xyz')" value="xyz" />
                  <el-option :label="t('link')" value="link" />
                  <el-option :label="t('token')" value="token" />
                </template>
              </el-select>
            </div>

            <!-- 灵摆类型 -->
            <div v-if="showPendulumType" class="field">
              <label class="field-label" for="card-pendulumType">{{ t('pendulumType') }}</label>
              <el-select
                id="card-pendulumType"
                v-model="formData.pendulumType"
                size="default"
                style="width: 100%"
                @change="updateCard"
              >
                <el-option :label="t('normalPendulum')" value="normal-pendulum" />
                <el-option :label="t('effectPendulum')" value="effect-pendulum" />
                <el-option :label="t('ritualPendulum')" value="ritual-pendulum" />
                <el-option :label="t('fusionPendulum')" value="fusion-pendulum" />
                <el-option :label="t('synchroPendulum')" value="synchro-pendulum" />
                <el-option :label="t('xyzPendulum')" value="xyz-pendulum" />
              </el-select>
            </div>

            <!-- 星级 / 阶级 -->
            <div v-if="showLevel || showRank" class="field">
              <label class="field-label" for="card-level">{{ showRank ? t('rank') : t('level') }}</label>
              <el-input-number
                id="card-level"
                v-model="formData[showRank ? 'rank' : 'level']"
                :min="0"
                :max="13"
                size="default"
                @change="updateCard"
              />
            </div>

            <div v-if="showAttribute || showSpellTrapIcon" class="field">
              <span class="field-label">{{ t(symbolKey) }}</span>
              <div
                :id="'card-' + symbolKey"
                class="attribute-options"
                :class="{ 'spell-trap-icons': showSpellTrapIcon }"
                :style="{ '--symbol-count': symbolOptions.length }"
                role="radiogroup"
                :aria-label="t(symbolKey)"
              >
                <label
                  v-for="opt in symbolOptions"
                  :key="opt.value"
                  :title="opt.label"
                  :class="{ selected: (formData[symbolKey] || '') === opt.value }"
                >
                  <input
                    v-model="formData[symbolKey]"
                    type="radio"
                    :name="symbolKey"
                    :aria-label="opt.label"
                    :value="opt.value"
                    @change="updateCard"
                  >
                  <img v-if="opt.value" :src="showSpellTrapIcon ? spellTrapImage(opt.value) : attributeImage(opt.value)" alt="">
                  <el-icon v-else><Close /></el-icon>
                  <small v-if="showSpellTrapIcon && uiLocale === 'zh-CN'">{{ opt.label }}</small>
                </label>
              </div>
            </div>

            <div v-if="showPendulumType" class="field">
              <label class="field-label" for="card-pendulumScale">{{ t('pendulumScale') }}</label>
              <div class="scale-row">
                <el-input-number
                  id="card-pendulumScale"
                  v-model="formData.pendulumScale"
                  :min="0"
                  :max="13"
                  :step-strictly="true"
                  :value-on-clear="0"
                  :aria-label="t('scaleLeft')"
                  controls-position="right"
                  @change="updateCard"
                />
                <el-button
                  :icon="Link"
                  :aria-label="t('linkScales')"
                  :title="t('linkScales')"
                  :aria-pressed="formData.pendulumScaleRight == null"
                  :type="formData.pendulumScaleRight == null ? 'primary' : 'default'"
                  plain
                  @click="toggleScaleLink"
                />
                <el-input-number
                  id="card-pendulumScaleRight"
                  :key="formData.pendulumScaleRight == null"
                  :model-value="formData.pendulumScaleRight ?? formData.pendulumScale"
                  :disabled="formData.pendulumScaleRight == null"
                  :min="0"
                  :max="13"
                  :step-strictly="true"
                  :value-on-clear="0"
                  :aria-label="t('scaleRight')"
                  controls-position="right"
                  @change="setStat('pendulumScaleRight', $event)"
                />
              </div>
            </div>

            <!-- 种族 / 类型 -->
            <div v-if="showAttribute" class="field">
              <label class="field-label" for="card-monsterType">{{ t('race') }}</label>
              <el-input
                id="card-monsterType"
                v-model="formData.monsterType"
                size="default"
                :placeholder="t('racePlaceholder')"
                clearable
                @input="scheduleUpdate()"
              >
                <template #append>
                  <el-dropdown trigger="click" :max-height="260" @command="setRace">
                    <el-button :aria-label="t('pickRace')" :title="t('pickRace')" :icon="ArrowDown" />
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item v-for="race in raceOptions" :key="race" :command="race">
                          {{ race }}
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </template>
              </el-input>
            </div>

            <!-- ATK / DEF -->
            <div v-for="key in statFields" :key="key" class="field">
              <label class="field-label" :for="'card-' + key">{{ key.toUpperCase() }}</label>
              <div class="stat-controls">
                <el-input-number
                  :id="'card-' + key"
                  :model-value="formData[key] < 0 ? null : formData[key]"
                  :placeholder="statSymbols[-formData[key] - 1]"
                  :min="isRushDuel ? -1 : -2"
                  :value-on-clear="0"
                  size="default"
                  @change="setStat(key, $event)"
                />
                <el-button
                  v-for="(label, index) in statSymbols"
                  :key="label"
                  size="small"
                  :type="formData[key] === -(index + 1) ? 'primary' : 'default'"
                  :aria-label="key.toUpperCase() + ' ' + label"
                  :aria-pressed="formData[key] === -(index + 1)"
                  @click="setStat(key, -(index + 1))"
                >
                  {{ label }}
                </el-button>
              </div>
            </div>

            <!-- MAX ATK -->
            <div v-if="showMaximumAtk" class="field">
              <label class="field-label">MAX ATK</label>
              <el-input-number
                v-model="formData.maximumAtk"
                :min="0"
                size="default"
                @change="updateCard"
              />
            </div>

            <!-- ATK/DEF 栏 -->
            <div v-if="showAtkBar" class="field">
              <label class="field-label">{{ t('atkBar') }}</label>
              <el-switch v-model="formData.atkBar" @change="updateCard" />
            </div>

            <!-- 连接箭头 -->
            <div v-if="showLinkArrows" class="field field-block">
              <label class="field-label">{{ t('linkMarker') }}</label>
              <div class="arrow-grid">
                <div
                  v-for="cell in arrowCells"
                  :key="cell.key"
                  class="arrow-cell"
                  :class="{
                    active: cell.value && formData.arrowList.includes(cell.value),
                    'arrow-cell--center': cell.center,
                  }"
                  :style="cell.center ? { visibility: 'hidden' } : {}"
                  :role="cell.value ? 'button' : undefined"
                  :tabindex="cell.value ? 0 : -1"
                  :aria-pressed="cell.value ? formData.arrowList.includes(cell.value) : undefined"
                  :aria-label="cell.value ? `${t('linkMarker')} ${cell.value}` : undefined"
                  @click="cell.value ? toggleArrow(cell.value) : undefined"
                  @keydown.enter.prevent="cell.value ? toggleArrow(cell.value) : undefined"
                  @keydown.space.prevent="cell.value ? toggleArrow(cell.value) : undefined"
                >
                  <svg
                    v-if="cell.icon"
                    viewBox="0 0 24 24"
                    width="24"
                    height="24"
                    class="arrow-svg"
                    :style="{ transform: 'rotate(' + cell.rotate + 'deg)' }"
                  >
                    <polygon points="12,2 18,10 14,10 14,18 10,18 10,10 6,10" fill="currentColor" />
                  </svg>
                </div>
              </div>
            </div>

            <!-- 卡背特殊参数 -->
            <template v-if="isYugiohBack">
              <div class="field">
                <label class="field-label" for="card-type">{{ t('backType') }}</label>
                <el-select
                  id="card-type"
                  v-model="formData.type"
                  size="default"
                  style="width: 100%"
                  @change="updateCard"
                >
                  <el-option :label="t('normal')" value="normal" />
                  <el-option :label="t('skyDragon')" value="sky-dragon" />
                  <el-option :label="t('tormentor')" value="tormentor" />
                  <el-option :label="t('wingedDragon')" value="winged-dragon" />
                </el-select>
              </div>
              <div class="field">
                <label class="field-label" for="card-logo">{{ t('logo') }}</label>
                <el-select
                  id="card-logo"
                  v-model="formData.logo"
                  size="default"
                  clearable
                  :placeholder="t('none')"
                  style="width: 100%"
                  @change="updateCard"
                >
                  <el-option label="OCG" value="ocg" />
                  <el-option label="TCG" value="tcg" />
                  <el-option label="RD" value="rd" />
                </el-select>
              </div>
              <div class="field">
                <label class="field-label">{{ t('backOptions') }}</label>
                <div class="switch-group">
                  <div class="switch-item">
                    <el-switch v-model="formData.konami" @change="updateCard" />
                    <span>{{ t('konami') }}</span>
                  </div>
                  <div class="switch-item">
                    <el-switch v-model="formData.register" @change="updateCard" />
                    <span>{{ t('register') }}</span>
                  </div>
                </div>
              </div>
            </template>

            <!-- 场地卡特殊参数 -->
            <div v-if="isFieldCenter" class="field">
              <label class="field-label">{{ t('fieldOptions') }}</label>
              <div class="switch-group">
                <div class="switch-item">
                  <el-switch v-model="formData.cardBack" :aria-label="t('backMode')" @change="updateCard" />
                  <span>{{ t('backMode') }}</span>
                </div>
              </div>
            </div>
          </template>

          <template v-if="showImage" #artwork>
            <ArtworkInput
              :key="artworkRevision"
              ref="artworkInput"
              v-model:image="formData.image"
              v-model:original="originalArt"
              :aspect="artworkAspect"
              :variants="artworkVariants"
              :variant-index="artworkIndex"
              @pending="cancelSearch"
              @change="updateCard"
              @select-variant="selectArtwork"
            />
          </template>

          <template v-if="showCardAttr" #textStyle>
            <!-- 字体 -->
            <div v-if="showFontSelect" class="field">
              <label class="field-label" for="card-font">{{ t('font') }}</label>
              <el-select
                id="card-font"
                v-model="formData.font"
                :placeholder="t(fontDefaultLabelKey)"
                size="default"
                style="width: 100%"
                @change="updateCard"
              >
                <el-option :label="t(fontDefaultLabelKey)" value="" />
                <el-option
                  v-for="(labelKey, value) in fontOptions"
                  :key="value"
                  :label="t(labelKey)"
                  :value="value"
                />
                <el-option v-if="isYugioh" :label="t('customFont')" value="custom" />
              </el-select>
            </div>

            <!-- 自定义字体（选中「自定义字体」后展开） -->
            <div v-if="isYugioh && formData.font === 'custom'" class="field field-block">
              <div class="custom-font-list">
                <div v-for="slot in CUSTOM_FONT_SLOTS" :key="slot" class="custom-font-row">
                  <span class="custom-font-label">{{ t(fontSlotLabelKeys[slot]) }}</span>
                  <span class="custom-font-name" :class="{ empty: !customFonts[slot] }" :title="customFonts[slot]?.fileName">
                    {{ customFonts[slot]?.fileName || t('fontSlotEmpty') }}
                  </span>
                  <div class="custom-font-btns">
                    <el-button size="small" @click="importFontSlot(slot)">{{ t('fontImport') }}</el-button>
                    <el-button
                      size="small"
                      text
                      type="danger"
                      :icon="Close"
                      :class="{ 'custom-font-remove': true, 'invisible': !customFonts[slot] }"
                      :aria-label="t('fontRemove') + ' ' + t(fontSlotLabelKeys[slot])"
                      @click="removeFontSlot(slot)"
                    />
                  </div>
                </div>
                <div class="custom-font-hint">{{ t('fontFormatHint') }}</div>
              </div>
            </div>

            <template v-if="isYugioh && formData.language === 'en'">
              <div v-for="key in ['nameZoom', 'typeZoom']" :key="key" class="field zoom-field">
                <span class="field-label">{{ t(key) }}</span>
                <el-slider
                  v-model="formData[key]"
                  :aria-label="t(key)"
                  :min="0.75"
                  :max="1.25"
                  :step="0.05"
                  :format-tooltip="zoomPercent"
                  @input="onSliderInput"
                  @change="updateCard"
                />
                <output>{{ zoomPercent(formData[key]) }}</output>
              </div>
            </template>
            <p v-if="isYugioh && formData.language === 'astral'" class="astral-hint">
              {{ t('astralHint') }}
            </p>

            <!-- 卡名颜色 -->
            <div class="field">
              <label class="field-label">{{ t('nameColor') }}</label>
              <div class="color-row">
                <el-color-picker v-model="formData.color" size="default" @change="updateCard" />
                <el-checkbox
                  v-if="showNameGradient"
                  v-model="formData.gradient"
                  style="margin-left: 8px"
                  @change="updateCard"
                >
                  {{ t('gradient') }}
                </el-checkbox>
                <span class="color-tip">{{ t('colorTip') }}</span>
              </div>
            </div>

            <!-- 渐变色 -->
            <template v-if="showNameGradient && formData.gradient">
              <div class="field-row">
                <div class="field field-half">
                  <label class="field-label">{{ t('gradientColor1') }}</label>
                  <el-color-picker v-model="formData.gradientColor1" size="default" @change="updateCard" />
                </div>
                <div class="field field-half">
                  <label class="field-label">{{ t('gradientColor2') }}</label>
                  <el-color-picker v-model="formData.gradientColor2" size="default" @change="updateCard" />
                </div>
              </div>
            </template>

            <!-- 对齐 -->
            <div v-if="showNameAlign" class="field">
              <label class="field-label">{{ t('nameAlign') }}</label>
              <el-radio-group v-model="formData.align" :aria-label="t('nameAlign')" @change="updateCard">
                <el-radio-button
                  v-for="opt in alignOptions"
                  :key="opt.value"
                  :value="opt.value"
                >
                  <span class="align-icon" :class="'align-' + opt.value" />
                  {{ opt.label }}
                </el-radio-button>
              </el-radio-group>
            </div>
          </template>

          <template v-if="showCardAttr" #effects>
            <!-- 灵摆描述 -->
            <div v-if="showPendulumType" class="field field-effect">
              <label class="field-label" for="card-pendulumDescription">{{ t('pendulumDesc') }}</label>
              <EffectInput
                id="card-pendulumDescription"
                v-model="formData.pendulumDescription"
                :fitted-zoom="pendulumFit"
                :rows="2"
                :placeholder="t('pendulumDescPlaceholder')"
                @input="scheduleUpdate()"
              />
            </div>

            <div v-if="showPendulumType" class="field zoom-field pendulum-zoom">
              <span class="field-label">{{ t('pendulumSize') }}</span>
              <el-slider
                :model-value="formData.pendulumDescriptionZoom ?? formData.descriptionZoom"
                :aria-label="t('pendulumSize')"
                :min="0.5"
                :max="1.5"
                :step="0.02"
                :format-tooltip="zoomPercent"
                @input="setPendulumZoom"
                @change="updateCard"
              />
              <output>{{ zoomPercent(formData.pendulumDescriptionZoom ?? formData.descriptionZoom) }}</output>
              <el-button
                size="small"
                :disabled="formData.pendulumDescriptionZoom == null"
                :title="t('syncFontSize')"
                :aria-label="t('syncFontSize')"
                :icon="Link"
                @click="setStat('pendulumDescriptionZoom', null)"
              />
            </div>

            <!-- 效果描述 (含 inline 开关) -->
            <div class="field field-effect">
              <div class="effect-header">
                <label class="field-label" for="card-effect">{{ t('effect') }}</label>
                <div class="switch-group">
                  <div class="switch-item">
                    <el-switch
                      v-model="formData.firstLineCompress"
                      size="small"
                      :aria-label="t('firstLineCompress')"
                      @change="updateCard"
                    />
                    <span>{{ t('firstLineCompress') }}</span>
                  </div>
                  <div class="switch-item">
                    <el-switch
                      v-model="formData.descriptionAlign"
                      size="small"
                      :aria-label="t('textCenter')"
                      @change="updateCard"
                    />
                    <span>{{ t('textCenter') }}</span>
                  </div>
                </div>
              </div>
              <EffectInput
                id="card-effect"
                v-model="formData.description"
                :fitted-zoom="descriptionFit"
                :rows="3"
                :placeholder="t('effectPlaceholder')"
                @input="scheduleUpdate()"
              />
            </div>

            <div v-if="studio && related.length" class="reference-strip">
              <span>{{ t('cardRefs') }}</span>
              <button
                v-for="item in related"
                :key="item.index"
                type="button"
                @click="locateReference(item)"
              >
                {{ setCards[item.index].name }} ↗
              </button>
            </div>
          </template>

          <template v-if="showCardAttr" #typography>
            <!-- 字号 / 字重 -->
            <div class="field field-slider">
              <label class="field-label">{{ t('fontSize') }}</label>
              <div class="slider-wrap">
                <el-slider
                  v-model="formData.descriptionZoom"
                  :aria-label="t('fontSize')"
                  :min="0.5"
                  :max="1.5"
                  :step="0.02"
                  @input="onSliderInput"
                  @change="updateCard"
                />
                <span class="slider-val">{{ formData.descriptionZoom.toFixed(2) }}</span>
              </div>
            </div>
            <div class="field field-slider">
              <label class="field-label">{{ t('fontWeight') }}</label>
              <div class="slider-wrap">
                <el-slider
                  v-model="formData.descriptionWeight"
                  :aria-label="t('fontWeight')"
                  :min="0"
                  :max="1"
                  :step="0.1"
                  @input="onSliderInput"
                  @change="updateCard"
                />
                <span class="slider-val">{{ formData.descriptionWeight }}</span>
              </div>
            </div>
          </template>

          <template #decoration>
            <div v-if="showCardAttr" class="field">
              <label class="field-label" for="card-package">{{ t('package') }}</label>
              <el-input
                id="card-package"
                v-model="formData.package"
                size="default"
                :placeholder="t('packagePlaceholder')"
                clearable
                @input="scheduleUpdate()"
              />
            </div>

            <!-- 版权 / 罕贵 -->
            <div v-if="showCopyright" class="field">
              <label class="field-label" for="card-copyright">{{ t('copyright') }}</label>
              <el-select
                id="card-copyright"
                v-model="formData.copyright"
                size="default"
                clearable
                :placeholder="t('none')"
                style="width: 100%"
                @change="updateCard"
              >
                <el-option :label="t('copyrightEN')" value="en" />
                <el-option :label="t('copyrightJP')" value="jp" />
                <el-option :label="t('copyrightSC')" value="sc" />
              </el-select>
            </div>
            <div v-if="rarityOptions.length" class="field">
              <label class="field-label" for="card-rare">{{ t('rare') }}</label>
              <el-select
                id="card-rare"
                v-model="formData.rare"
                size="default"
                clearable
                :placeholder="t('none')"
                style="width: 100%"
                @change="updateCard"
              >
                <el-option
                  v-for="rarity in rarityOptions"
                  :key="rarity"
                  :label="rarity.toUpperCase()"
                  :value="rarity"
                />
              </el-select>
            </div>

            <!-- 防伪标 -->
            <div v-if="showLaser" class="field">
              <label class="field-label" for="card-laser">{{ t('laser') }}</label>
              <el-select
                id="card-laser"
                v-model="formData.laser"
                size="default"
                clearable
                :placeholder="t('none')"
                style="width: 100%"
                @change="updateCard"
              >
                <el-option :label="t('laser1')" value="laser1" />
                <el-option :label="t('laser2')" value="laser2" />
                <el-option :label="t('laser3')" value="laser3" />
                <el-option :label="t('laser4')" value="laser4" />
              </el-select>
            </div>

            <!-- 周年 -->
            <div v-if="showTwentieth" class="field">
              <label class="field-label" for="card-twentieth">{{ t('twentieth') }}</label>
              <el-select
                id="card-twentieth"
                v-model="formData.twentieth"
                size="default"
                clearable
                :placeholder="t('none')"
                style="width: 100%"
                @change="updateCard"
              >
                <!-- 25周年需先放入 twentyfive.png，缺素材时选中不显示任何图案 -->
                <el-option :label="t('twentieth20')" value="twentieth" />
              </el-select>
            </div>

            <div v-if="showLegend" class="field">
              <label class="field-label">{{ t('legend') }}</label>
              <el-switch v-model="formData.legend" @change="updateCard" />
            </div>

            <!-- 圆角 -->
            <div class="field">
              <label class="field-label">{{ t('radius') }}</label>
              <el-switch v-model="formData.radius" :aria-label="t('radius')" @change="updateCard" />
            </div>
          </template>

          <template #default>
            <!-- JSON 编辑器 -->
            <details class="json-section" @toggle="toggleJsonEditor">
              <summary>{{ t('advanced') }}</summary>
              <json-editor-vue
                v-if="jsonEditorOpen"
                v-model="jsonData"
                style="width: 100%; height: 300px"
                mode="text"
                v-bind="jsonOption"
              />
            </details>
          </template>
        </EditorSections>
      </div>
    </div>
    <footer class="site-footer">
      <button type="button" @click="credits.showModal()">{{ t('credits') }} · v{{ version }}{{ revisionTag }}</button> ·
      Powered by <a href="https://ygocdb.com/" target="_blank" rel="noopener">ygocdb.com</a> · <a href="https://ygoprodeck.com/" target="_blank" rel="noopener">ygoprodeck.com</a> · <a href="http://www.ygotoken.com/" target="_blank" rel="noopener">ygotoken.com</a> · <a href="https://github.com/iloveaimer/YuGiOh-Card" target="_blank" rel="noopener">GitHub</a>
    </footer>
    <dialog ref="credits" class="credits" :aria-label="t('credits')">
      <el-button :icon="Close" :aria-label="t('closePanel')" @click="credits.close()" />
      <h2>{{ t('studioName') }} · v{{ version }}</h2>
      <p>{{ t('productInfo') }} · <a href="https://github.com/iloveaimer/YuGiOh-Card" target="_blank" rel="noopener">iloveaimer</a></p>
      <p>{{ t('derivedFrom') }} <a href="https://github.com/kooriookami/yugioh-card" target="_blank" rel="noopener">kooriookami/yugioh-card</a></p>
      <pre>{{ license }}</pre>
    </dialog>
  </div>
</template>

<script setup>
import {
  ArrowDown,
  Close,
  Coin,
  Collection,
  DocumentAdd,
  Download,
  Files,
  FolderOpened,
  Link,
  PictureFilled,
  Postcard,
  Reading,
  RefreshLeft,
  RefreshRight,
  Upload,
  Warning,
  ZoomIn,
  ZoomOut,
} from '@element-plus/icons-vue';
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, toRaw, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { RenderEvent } from 'leafer-unified';
import { FieldCenterCard, RushDuelCard, YugiohBackCard, YugiohCard, YugiohSeries2Card } from 'yugioh-card';
import license from '../../LICENSE?raw';
import { version } from '../../package.json';
import ArtworkInput from './ArtworkInput.vue';
import CardHotspots from './CardHotspots.vue';
import EditorSections from './EditorSections.vue';
import EffectInput from './EffectInput.vue';
import SetLibrary from './SetLibrary.vue';
import StudioSettings from './StudioSettings.vue';
import WorkLibrary from './WorkLibrary.vue';
import { t, setLocale, useUiLocale } from '@/i18n';
import { CLASSIC_PASSWORDS, CLASSIC_TEXTS } from '@/assets/demo/classic-cards';
import fieldCenterDemo from '@/assets/demo/field-center-demo';
import rushDuelDemo from '@/assets/demo/rush-duel-demo';
import yugiohBackDemo from '@/assets/demo/yugioh-back-demo';
import yugiohDemo from '@/assets/demo/yugioh-demo';
import yugiohSeries2Demo from '@/assets/demo/yugioh-series-2-demo';
import {
  CUSTOM_FONT_SLOTS,
  CUSTOM_FONT_ACCEPT,
  importCustomFont,
  restoreCustomFont,
  removeCustomFont,
} from '@/utils/customFont';
import { readCardFile } from '@/utils/card-format';
import { createCardSearch } from '@/utils/card-search';
import { CARD_ICONS, cardIcon } from '@/utils/card-symbols';
import { cardFileName, exportCardPng, exportSetOutput, renderCardPreview } from '@/utils/export-card';
import { rememberType } from '@/utils/edit-history';
import { FONT_OPTIONS, standardRarities } from '@/utils/set-tools';
import { showGotcha } from '@/utils/studio-settings';
import { useWorkspace } from '@/utils/use-workspace';
import { clampExportRatio } from '@/utils/export-size';
import { RACE_MAP } from '@/utils/ocgData';
import { createSetFile, readSetFile } from '@/utils/set-file';
import { useCardSet } from '@/utils/use-card-set';
import {
  buildArtworkUrl,
  buildCardImageCandidates,
  normalizeImageUrl,
  resolveCardImage,
} from '@/utils/card-image';

const JsonEditorVue = defineAsyncComponent(() => import('json-editor-vue'));
const revisionTag = import.meta.env.VITE_APP_REVISION ? ' · ' + import.meta.env.VITE_APP_REVISION.slice(0, 7) : '';
const jsonEditorOpen = ref(false);
const editor = ref(null);
const credits = ref(null);
const library = ref(null);
const setInput = ref(null);

const card = ref(null);
const cardLeaf = shallowRef(null);
// 只显示当前卡面实际使用的字号，不把自动适配值写回草稿或撤销历史。
const descriptionFit = ref(null);
const pendulumFit = ref(null);
const fittedZoom = leaf => leaf?.group?.scaleY < 0.995 ? leaf.fontScale * leaf.group.scaleY : null;
const reportTextFit = () => {
  descriptionFit.value = fittedZoom(cardLeaf.value?.descriptionLeaf);
  pendulumFit.value = fittedZoom(cardLeaf.value?.pendulumDescriptionLeaf);
};
const exportScale = ref(3);
const pngSize = computed(() => {
  if (!cardLeaf.value) return null;
  const { cardWidth, cardHeight } = cardLeaf.value;
  const { ratio, downscaled } = clampExportRatio(cardWidth, cardHeight, exportScale.value, 1);
  // 浏览器写入 canvas.width / height 时会截去小数部分，例如半幅高度为 1015。
  return { width: Math.floor(cardWidth * ratio), height: Math.floor(cardHeight * ratio), downscaled };
});
const uiLocale = useUiLocale();

const form = reactive({
  card: 'yugioh',
});

const onUiLangChange = lang => {
  setLocale(lang);
};

const cardTypeOptions = computed(() => [
  { label: t('cardYugioh'), value: 'yugioh' },
  { label: t('cardRushDuel'), value: 'rush-duel' },
  { label: t('cardBack'), value: 'yugioh-back' },
  { label: t('cardField'), value: 'field-center' },
  { label: t('cardSeries2'), value: 'yugioh-series-2' },
]);

const alignOptions = computed(() => [
  { label: t('alignLeft'), value: 'left' },
  { label: t('alignCenter'), value: 'center' },
  { label: t('alignRight'), value: 'right' },
]);

const attributeOptions = computed(() => [
  { label: t('attrNone'), value: '' },
  { label: t('attrDark'), value: 'dark' },
  { label: t('attrLight'), value: 'light' },
  { label: t('attrEarth'), value: 'earth' },
  { label: t('attrWater'), value: 'water' },
  { label: t('attrFire'), value: 'fire' },
  { label: t('attrWind'), value: 'wind' },
  { label: t('attrDivine'), value: 'divine' },
]);

const formData = reactive({ ...yugiohDemo });
const jsonData = ref('');
const jsonOption = reactive({
  mainMenuBar: false,
  statusBar: false,
});

// 用户自定义字体（三槽位：卡名/正文/数值），独立于 formData（不进 JSON 编辑器/导出）
const customFonts = reactive({
  name: null, // { family, fileName } | null
  body: null,
  number: null,
});

// 组装传给渲染层的数据：formData + 当前自定义字体槽位映射
const getCustomFonts = () => {
  const cf = {};
  CUSTOM_FONT_SLOTS.forEach(slot => {
    if (customFonts[slot]) {
      cf[slot] = customFonts[slot].family;
    }
  });
  return cf;
};

// 预览倍率仅用于当前窗口，不改写导入的卡片数据。
const previewScale = ref(0.5);
const buildCardData = () => ({ ...toRaw(formData), customFonts: getCustomFonts(), scale: previewScale.value });

// 自定义字体槽位的 i18n 文案 key
const fontSlotLabelKeys = {
  name: 'fontSlotName',
  body: 'fontSlotBody',
  number: 'fontSlotNumber',
};

const isYugioh = computed(() => form.card === 'yugioh');
const isRushDuel = computed(() => form.card === 'rush-duel');
const isYugiohBack = computed(() => form.card === 'yugioh-back');
const isFieldCenter = computed(() => form.card === 'field-center');
const isYugiohSeries2 = computed(() => form.card === 'yugioh-series-2');

const cardTypeChoices = computed(() => {
  if (isRushDuel.value) {
    return [
      { label: t('monster'), value: 'monster' },
      { label: t('spell'), value: 'spell' },
      { label: t('trap'), value: 'trap' },
    ];
  }
  return [
    { label: t('monster'), value: 'monster' },
    { label: t('spell'), value: 'spell' },
    { label: t('trap'), value: 'trap' },
    ...(isYugioh.value ? [{ label: t('pendulum'), value: 'pendulum' }] : []),
  ];
});

// 字体下拉在游戏王/2期卡类下显示
const showFontSelect = computed(() => isYugioh.value || isYugiohSeries2.value);
const fontOptions = computed(() => FONT_OPTIONS[formData.language] || {});

// 「系统默认」选项的 label 随卡片语言动态变化，准确展示当前语言的默认字体
const fontDefaultLabelKey = computed(() => {
  const map = {
    sc: 'fontDefaultSc',
    tc: 'fontDefaultTc',
    en: 'fontDefaultEn',
    jp: 'fontDefaultJp',
    kr: 'fontDefaultKr',
    astral: 'fontDefaultAstral',
  };
  return map[formData.language] || 'fontDefault';
});
const showNameAlign = computed(() => isYugioh.value || isYugiohSeries2.value);
const showNameGradient = computed(() => isYugioh.value || isYugiohSeries2.value);
const showCardAttr = computed(() => !isYugiohBack.value && !isFieldCenter.value);
const showMonsterType = computed(() => showCardAttr.value && formData.type === 'monster');
const showPendulumType = computed(() => isYugioh.value && formData.type === 'pendulum');
const showAttribute = computed(() => showMonsterType.value || showPendulumType.value);
const showLinkArrows = computed(() => isYugioh.value && showMonsterType.value && formData.cardType === 'link');
const showRank = computed(() => isYugioh.value && (
  (showMonsterType.value && formData.cardType === 'xyz') ||
  (showPendulumType.value && formData.pendulumType === 'xyz-pendulum')
));
const showLevel = computed(() => showAttribute.value && !showRank.value && !showLinkArrows.value);
const statFields = computed(() => !showAttribute.value ? [] : showLinkArrows.value ? ['atk'] : ['atk', 'def']);
const statSymbols = computed(() => {
  if (isYugiohSeries2.value) return ['????', 'X000'];
  return isRushDuel.value ? ['?'] : ['?', '∞'];
});
const showAtkBar = computed(() => isYugioh.value && showAttribute.value);
const showMaximumAtk = computed(() => isRushDuel.value && showMonsterType.value);
const showSpellTrapIcon = computed(() => showCardAttr.value && ['spell', 'trap'].includes(formData.type));
const symbolKey = computed(() => showSpellTrapIcon.value ? 'icon' : 'attribute');
const symbolOptions = computed(() => showSpellTrapIcon.value
  ? CARD_ICONS[formData.type].map(value => ({
    value, label: t(value === 'quick-play' ? 'quickPlay' : value || 'normal'),
  }))
  : attributeOptions.value);
const spellTrapImage = icon => `${resourcePath}/${form.card}/image/icon-${icon}.png`;
const showCopyright = computed(() => isYugioh.value || isYugiohSeries2.value);
const showLaser = showCardAttr;
const showLegend = isRushDuel;
const showTwentieth = isYugioh;
const rarityOptions = computed(() => {
  if (isRushDuel.value) return ['sr', 'rr', 'pser'];
  if (!isYugioh.value) return [];
  return standardRarities(formData.type);
});

const attributeImage = attribute => {
  if (isRushDuel.value || (isYugiohSeries2.value && formData.language === 'jp')) {
    return `${resourcePath}/${form.card}/image/attribute-${attribute}${formData.language === 'jp' ? '-jp' : ''}.png`;
  }
  const suffix = ['en', 'jp', 'kr', 'astral'].includes(formData.language) ? '-' + formData.language : '';
  return `${resourcePath}/yugioh/image/attribute-${attribute}${suffix}.png`;
};
const raceOptions = computed(() => Object.values(RACE_MAP[formData.language] || RACE_MAP.sc));
const setRace = race => {
  const current = String(formData.monsterType || '');
  const slash = current.search(/[/／]/);
  formData.monsterType = race + (slash < 0 ? '' : current.slice(slash));
  updateCard();
};

const showImage = computed(() => showCardAttr.value || (isFieldCenter.value && !formData.cardBack));
const artworkInput = ref(null);
const artworkRevision = ref(0);
const originalArt = ref('');
const dragging = ref(false);
const artworkAspect = computed(() => getCardEntry(form.card).aspect || 1);

const matches = shallowRef([]);
const searchSource = ref('');
const nameSearchKeyword = ref('');
const nameSource = ref('cn');
let currentSearch;
const cancelSearch = () => {
  matches.value = [];
  currentSearch?.abort();
  currentSearch = null;
  searchSource.value = '';
};

// 按连接标记在卡框上的实际方位布置八个方向。
const arrowCells = [
  { key: 'nw', icon: true, value: 8, rotate: 315 },
  { key: 'n', icon: true, value: 1, rotate: 0 },
  { key: 'ne', icon: true, value: 2, rotate: 45 },
  { key: 'w', icon: true, value: 7, rotate: 270 },
  { key: 'c', center: true },
  { key: 'e', icon: true, value: 3, rotate: 90 },
  { key: 'sw', icon: true, value: 6, rotate: 225 },
  { key: 's', icon: true, value: 5, rotate: 180 },
  { key: 'se', icon: true, value: 4, rotate: 135 },
];

// 轻量防抖：避免长文本实时输入时频繁重绘卡顿
let updateTimer = null;
// 最近一次由表单写出的 JSON 文本，用于区分「表单同步」与「用户在编辑器里改」
let jsonSnapshot = '';

// 折叠状态不序列化可能含有大幅 base64 卡图的表单。
const setJsonText = () => {
  if (!jsonEditorOpen.value) return;
  jsonData.value = JSON.stringify(formData, null, 2);
  jsonSnapshot = jsonData.value;
};

const toggleJsonEditor = event => {
  jsonEditorOpen.value = event.target.open;
  if (jsonEditorOpen.value) setJsonText();
  else jsonData.value = jsonSnapshot = '';
};

const scheduleUpdate = () => {
  cancelSearch();
  clearTimeout(updateTimer);
  updateTimer = setTimeout(updateCard, 120);
};

const preview = ref(null);
let previewObserver;
let autoFit = true;

const setPreviewScale = scale => {
  previewScale.value = scale;
  const instance = cardLeaf.value;
  if (!instance) return;
  instance.data.scale = scale;
  instance.updateScale();
  card.value.style.width = instance.leafer.width + 'px';
  card.value.style.height = instance.leafer.height + 'px';
};

const fitPreview = () => {
  const instance = cardLeaf.value;
  const el = preview.value;
  if (!instance || !el) return;
  const style = getComputedStyle(el);
  const width = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const height = el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  if (width <= 0 || height <= 0) return;
  const fitScale = Math.min(2, Math.min(width / instance.cardWidth, height / instance.cardHeight) * window.devicePixelRatio);
  if (autoFit) setPreviewScale(Math.floor(fitScale * 1000) / 1000);
};

const adjustZoom = delta => {
  autoFit = false;
  setPreviewScale(Math.min(2, Math.max(0.05, previewScale.value + delta)));
};

const resetZoom = () => {
  autoFit = true;
  fitPreview();
};

// 默认示例卡（青眼白龙）各语言的完整数据，切换语言时同步切换（避免中文文本用英文字体渲染乱码）
// 切换语言只替换上次由卡库填入且未手改的文字，保留裁剪、刻度和其他自定义项。
let lastLookup;
function translateFields(previous, next) {
  for (const key of ['name', 'monsterType', 'description', 'pendulumDescription']) {
    if (formData[key] === previous[key] && next[key]) formData[key] = next[key];
  }
}

const changeLanguage = lang => {
  if (formData.font !== 'custom' && !Object.hasOwn(fontOptions.value, formData.font)) formData.font = '';
  const password = String(formData.password || '').trim();
  if (lastLookup?.password === password) {
    updateCard();
    search('language');
    return;
  }
  const texts = CLASSIC_TEXTS[formData.type] || CLASSIC_TEXTS.monster;
  const demo = Object.values(texts).find(data =>
    data.name === formData.name || data.description === formData.description);
  if (demo && texts[lang] && password === (CLASSIC_PASSWORDS[formData.type] || getCardEntry(form.card).demo.password)) {
    translateFields(demo, texts[lang]);
  }
  updateCard();
};

onMounted(async () => {
  mountDraft('yugioh');
  window.addEventListener('paste', onPaste);
  window.addEventListener('keydown', onShortcut);
  previewObserver = new ResizeObserver(fitPreview);
  previewObserver.observe(preview.value);
  // 恢复用户自定义字体（跨会话持久化），三槽位并行加载
  await Promise.all(CUSTOM_FONT_SLOTS.map(async slot => {
    const res = await restoreCustomFont(slot);
    if (res) {
      customFonts[slot] = { family: res.family, fileName: res.fileName };
    }
  }));
  // 若当前为经典卡，用恢复的自定义字体重绘
  if (isYugioh.value && formData.font === 'custom' && cardLeaf.value) {
    updateCard();
  }
});

onBeforeUnmount(() => {
  // 防抖定时器必须清理：卸载后回调仍会访问已 destroy 的 leafer
  if (updateTimer) {
    clearTimeout(updateTimer);
    updateTimer = null;
  }
  if (sliderFrame) {
    cancelAnimationFrame(sliderFrame);
    sliderFrame = 0;
  }
  cancelSearch();
  // 卸载后卡图回退的结果不再写回
  imageResolveToken += 1;
  window.removeEventListener('paste', onPaste);
  window.removeEventListener('keydown', onShortcut);
  previewObserver?.disconnect();
  cardLeaf.value?.leafer.destroy();
  cardLeaf.value = null;
});

// 卡类型 → 渲染类 + 示例数据；新增卡类型只需在此登记一处
const CARD_REGISTRY = {
  yugioh: { Card: YugiohCard, demo: yugiohDemo },
  'rush-duel': { Card: RushDuelCard, demo: rushDuelDemo, aspect: 1254 / 1258 },
  'yugioh-back': { Card: YugiohBackCard, demo: yugiohBackDemo },
  'field-center': { Card: FieldCenterCard, demo: fieldCenterDemo, aspect: 1308 / 1907 },
  'yugioh-series-2': { Card: YugiohSeries2Card, demo: yugiohSeries2Demo, aspect: 990 / 1100 },
};

const getCardEntry = cardType => CARD_REGISTRY[cardType] || CARD_REGISTRY.yugioh;

const resourcePath = window.__YG__?.resourcePath ??
  (import.meta.env.PROD ? './assets/src/assets/yugioh-card' : 'src/assets/yugioh-card');

let typeChoices = {};
const replaceForm = (data, original = '', lookupData, choices = {}) => {
  cancelSearch();
  typeChoices = choices;
  lastLookup = lookupData;
  artworkRevision.value++;
  originalArt.value = original;
  clearTimeout(updateTimer);
  updateTimer = null;
  nameSearchKeyword.value = '';
  Object.keys(formData).forEach(key => delete formData[key]);
  // 草稿、套卡与卡库作品统一从这里恢复，顺带把旧版直连卡图换成可导出的地址
  Object.assign(formData, data?.image ? { ...data, image: normalizeImageUrl(data.image) } : data);
};

// 单卡的五份草稿与套卡互相独立，裁剪原图和检索上下文不写入文件。
const readDraft = () => ({ data: { ...toRaw(formData) }, original: originalArt.value, lastLookup, choices: typeChoices });
// 替换后可立即撤销。后续编辑或切换卡片时失效，避免把旧内容写入另一张卡。
const previousCard = shallowRef(null);
let editRevision = 0;
watch(formData, () => {
  editRevision++;
  previousCard.value = null;
}, { flush: 'sync' });
const loadDraft = draft => {
  replaceForm(draft.data, draft.original, draft.lastLookup, draft.choices);
  updateCard();
};
const {
  studio, title: setTitle, active: setIndex, cards: setCards, entries, report, canUndo,
  select: selectCard, add: addCard, remove: removeCard, rename: renameCard, undo: undoRename,
  leave, open: openSet, newSet, reset: resetSetCard, markSaved, loadClassicSet, loadMistHarbor,
  appendDraft, reorder, batchEdit, snapshot, restoreSet,
} = useCardSet(formData, readDraft, loadDraft, getYgotokenImageUrl);
const related = computed(() => {
  const found = new Map();
  for (const item of report.value.references) {
    if (item.index !== setIndex.value && item.name === formData.name?.trim() && item.status === 'matched') {
      found.set(item.index, item);
    }
  }
  return [...found.values()];
});

const drafts = new Map();
let singleTemplate = 'yugioh';
const mountDraft = (cardType, draft) => {
  jsonEditorOpen.value = false;
  jsonData.value = jsonSnapshot = '';
  form.card = cardType;
  cardLeaf.value?.leafer.destroy();
  const { Card, demo } = getCardEntry(cardType);
  replaceForm(draft?.data || demo, draft?.original, draft?.lastLookup, draft?.choices);
  cardLeaf.value = new Card({ view: card.value, data: buildCardData(), resourcePath });
  cardLeaf.value.leafer.on(RenderEvent.END, reportTextFit);
  resetZoom();
};
const changeCard = cardType => {
  if (studio.value || form.card === cardType) return;
  drafts.set(form.card, readDraft());
  mountDraft(cardType, drafts.get(cardType));
};
const switchMode = next => {
  if (next === studio.value) return;
  if (next) {
    singleTemplate = form.card;
    drafts.set(singleTemplate, readDraft());
    studio.value = true;
    mountDraft('yugioh', entries.value[setIndex.value]);
  } else {
    leave();
    mountDraft(singleTemplate, drafts.get(singleTemplate));
  }
};
const context = computed(() => studio.value ? 'set' : form.card);
const workTitle = computed(() => studio.value
  ? setTitle.value.trim() || t('untitledSet')
  : formData.name?.trim() || cardTypeOptions.value.find(option => option.value === form.card)?.label || t('untitledCard'));
const currentSet = () => ({ entries: snapshot(), active: setIndex.value, title: setTitle.value });
const currentWork = () => studio.value ? currentSet() : readDraft();
const captureWork = () => ({ kind: context.value, value: currentWork() });
const captureWorkspace = () => {
  const singles = Object.fromEntries(drafts);
  if (!studio.value) singles[form.card] = readDraft();
  return {
    kind: 'auto', singles, set: currentSet(), studio: studio.value,
    template: studio.value ? singleTemplate : form.card, scale: exportScale.value,
  };
};
const applyHistory = value => {
  if (studio.value) {
    restoreSet(value);
    loadDraft(value.entries[value.active]);
  } else loadDraft(value);
};

function restoreWork(item) {
  startSession(item.kind === 'auto');
  if (item.kind === 'auto') {
    drafts.clear();
    for (const [key, value] of Object.entries(item.singles)) drafts.set(key, value);
    singleTemplate = item.template;
    restoreSet(item.set);
    studio.value = item.studio;
    exportScale.value = item.scale;
    if (studio.value) mountDraft('yugioh', entries.value[setIndex.value]);
    else mountDraft(singleTemplate, drafts.get(singleTemplate));
  } else if (item.kind === 'set') {
    switchMode(true);
    rememberContext('set', currentSet());
    applyHistory(item.value);
  } else {
    switchMode(false);
    changeCard(item.kind);
    rememberContext(item.kind, readDraft());
    loadDraft(item.value);
  }
  resume.value = null;
  schedule();
}

const { move, canBack, canForward, status, resume, resumeLast, rememberContext, flush, schedule, startSession } = useWorkspace({
  sources: [formData, originalArt, entries, setTitle, studio, setIndex, context, exportScale],
  context, current: currentWork, workspace: captureWorkspace, apply: applyHistory,
  title: workTitle, restore: restoreWork,
});
const clearResume = id => {
  if (resume.value?.id === id) resume.value = null;
};
const pushSet = () => {
  if (studio.value || !isYugioh.value) return;
  rememberContext('set', currentSet());
  const name = appendDraft(readDraft());
  switchMode(true);
  ElMessage.success(t('pushSet') + ' · ' + name);
};

const editField = field => {
  if (studio.value && field === 'name') library.value.show('rename');
  else editor.value.focusField(field);
};
const locateReference = async item => {
  selectCard(item.index);
  await nextTick();
  const field = item.field;
  const el = await editor.value.focusField(field);
  if (!el) return;
  const target = '「' + item.name + '」';
  if (el.value.startsWith(target, item.offset)) el.setSelectionRange(item.offset, item.offset + target.length);
};

// 导入自定义字体到指定槽位（卡名 name / 正文 body / 数值 number）
const importFontSlot = slot => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = CUSTOM_FONT_ACCEPT;
  input.onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const { family, fileName } = await importCustomFont(slot, file);
      customFonts[slot] = { family, fileName };
      ElMessage.success(t('fontImportSuccess'));
      updateCard();
    } catch (err) {
      console.error(`[customFont] 导入槽位 ${slot} 失败:`, err);
      ElMessage.error(t('fontImportError'));
    }
  };
  input.click();
};

// 移除指定槽位的自定义字体
const removeFontSlot = async slot => {
  try {
    await removeCustomFont(slot);
    customFonts[slot] = null;
    updateCard();
  } catch {
    ElMessage.error(t('fontRemoveError'));
  }
};

const zoomPercent = value => Math.round(value * 100) + '%';

const setStat = (key, value) => {
  formData[key] = value;
  updateCard();
};

const toggleScaleLink = () => {
  setStat('pendulumScaleRight', formData.pendulumScaleRight == null ? formData.pendulumScale : null);
};

const setPendulumZoom = zoom => {
  formData.pendulumDescriptionZoom = zoom;
  onSliderInput();
};

// 切换类型沿用正在编辑的卡，不载入示例或替换卡图。
const setCardType = type => {
  const { choices, target } = rememberType(formData, typeChoices, type);
  typeChoices = choices;
  formData.type = type;
  formData.icon = cardIcon(type, target?.icon ?? formData.icon);
  const rarity = target?.rare ?? formData.rare;
  formData.rare = rarityOptions.value.includes(rarity) ? rarity : '';
  updateCard();
};

const updateCard = () => {
  cancelSearch();
  // 取消待执行防抖，避免旧数据覆盖当前更新
  if (updateTimer) {
    clearTimeout(updateTimer);
    updateTimer = null;
  }
  if (cardLeaf.value) {
    // toRaw 确保将 reactive proxy 转为纯对象传入，避免 Leafer 内部 Proxy 干扰
    // setData 内部会调用 draw()，而 draw() 最后一步已含 updateScale()，无需重复调用
    cardLeaf.value.setData(buildCardData());
  }
  setJsonText();
};

// 异画：ygotoken 同一 cid 下可能有多张插画，切换时改写 image 地址。
const artworkCid = ref(0);

// 高亮项由图片地址反推，切卡或恢复草稿后不会和实际卡图脱节
const artworkIndex = computed(() => {
  const hit = formData.image?.match(/\/altered\/webp\/\d+-(\d+)\.webp/);
  return hit ? Number(hit[1]) : 0;
});

const artworkVariants = computed(() => {
  if (!artworkCid.value) return [];
  // 预渲染一批候选，由缩略图自身 onerror 剔除不存在的编号。
  // 逐个探测会被 weserv 首次回源拖到超时，反而误判成没有异画。
  return Array.from({ length: 9 }, (_, index) => ({
    index,
    url: buildArtworkUrl(artworkCid.value, index, import.meta.env.DEV),
    label: index === 0 ? t('artworkOriginal') : `${t('artworkVariant')} ${index}`,
  }));
});

const selectArtwork = index => {
  if (index === artworkIndex.value) return;
  const url = buildArtworkUrl(artworkCid.value, index, import.meta.env.DEV);
  if (!url) return;
  formData.image = url;
  updateCard();
};

const resetCard = () => {
  const previous = readDraft();
  if (studio.value) resetSetCard();
  else replaceForm(getCardEntry(form.card).demo);
  previousCard.value = previous;
  resetZoom();
  updateCard();
  ElMessage.success(t('resetSuccess'));
};

const batchInput = ref(null);
let batchTemplate = 'yugioh';
const pickBatchFiles = template => {
  batchTemplate = template;
  batchInput.value.click();
};
const batchLoading = ref(false);
const progress = ref('');
const exporting = ref(false);

const exportImage = async () => {
  if (exporting.value || batchLoading.value) return;
  exporting.value = true;
  try {
    const { Card } = getCardEntry(form.card);
    const data = { ...toRaw(formData), customFonts: getCustomFonts() };
    if (await exportCardPng(Card, resourcePath, data, exportScale.value)) {
      ElMessage.warning(t('exportImageDownscaled'));
    }
    showGotcha();
  } catch (err) {
    console.error('[exportImage] 导出失败:', err);
    ElMessage.error(t('exportImageError'));
  } finally {
    exporting.value = false;
  }
};

const setDefaults = { ...yugiohDemo, image: '', password: '' };
async function readBatch(files, template) {
  const { demo } = getCardEntry(template);
  const cards = [];
  for (const file of files) {
    const parsed = JSON.parse(await file.text());
    if (parsed?.format === 'yugioh-card-set') {
      if (template !== 'yugioh') throw new TypeError('Card sets require the standard template');
      for (const data of readSetFile(parsed, setDefaults).cards) cards.push(data);
    } else {
      const list = Array.isArray(parsed) ? parsed : [parsed];
      if (!list.length) throw new TypeError('Empty batch');
      for (const data of list) cards.push(readCardFile(data, demo));
    }
  }
  return cards;
}

const onBatchFiles = event => {
  const files = [...event.target.files];
  event.target.value = '';
  if (files.length && studio.value) runBatch(() => readBatch(files, batchTemplate), batchTemplate);
};

const exportSet = () => runBatch(() => setCards.value.map(data => ({ ...toRaw(data) })));
const renderPrintPreview = data => renderCardPreview(YugiohCard, resourcePath, { ...toRaw(data), customFonts: getCustomFonts() });
const outputSet = async options => {
  if (exporting.value || batchLoading.value || !studio.value) return;
  batchLoading.value = true;
  try {
    const limited = await exportSetOutput(options, {
      Card: YugiohCard, resourcePath, title: setTitle.value.trim() || t('untitledSet'),
      cards: setCards.value.map(data => ({ ...toRaw(data) })),
      scale: exportScale.value, customFonts: getCustomFonts(),
      onProgress: (done, total) => { progress.value = done + '/' + total; },
    });
    if (limited) ElMessage.warning(t('exportImageDownscaled'));
    if (options.format !== 'print') ElMessage.success(t('exportSuccess'));
    if (options.format === 'zip') showGotcha();
  } catch (error) {
    console.error(error);
    ElMessage.error(t('exportImageError'));
  } finally {
    progress.value = '';
    batchLoading.value = false;
  }
};
const runBatch = async (readItems, template = 'yugioh') => {
  if (exporting.value || batchLoading.value) return;
  const { Card } = getCardEntry(template);
  const customFonts = getCustomFonts();
  const scale = exportScale.value;
  batchLoading.value = true;
  let exported = 0;
  let downscaled = false;
  try {
    // 先校验全部文件，防止坏文件造成只导出前半套。重名只改文件名，保留卡面原文。
    const items = await readItems();
    const used = new Set();
    for (const raw of items) {
      const base = cardFileName(raw.name, `card-${exported + 1}`);
      let name = base;
      for (let n = 2; used.has(name.toLowerCase()); n++) name = `${base} (${n})`;
      used.add(name.toLowerCase());
      const limited = await exportCardPng(Card, resourcePath, { ...raw, customFonts }, scale, name);
      downscaled ||= limited;
      exported += 1;
      progress.value = exported + '/' + items.length;
    }
    if (downscaled) ElMessage.warning(t('exportImageDownscaled'));
    ElMessage.success(`${t('batchExportDone')} ${exported}`);
    showGotcha();
  } catch (err) {
    console.error('[batchExport] 批量导出失败:', err);
    ElMessage.error(t('batchExportFail'));
  } finally {
    progress.value = '';
    batchLoading.value = false;
  }
};

// 导出 JSON 数据
const downloadJson = (name, data) => {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cardFileName(name)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // 立即 revoke 会让部分浏览器中断下载，延后释放
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const exportData = () => {
  downloadJson(formData.name, formData);
  ElMessage.success({ message: t('exportSuccess'), grouping: true, duration: 1200 });
};

const saveProject = () => {
  const title = setTitle.value.trim() || t('untitledSet');
  downloadJson(title, createSetFile(title, setCards.value));
  markSaved();
  ElMessage.success({ message: t('setSaved'), grouping: true, duration: 1200 });
};

const pendingProject = shallowRef(null);
let projectRequest = 0;
const readProject = async event => {
  const request = ++projectRequest;
  const currentLibrary = library.value;
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    const project = readSetFile(JSON.parse(await file.text()), setDefaults);
    if (request !== projectRequest || !studio.value || library.value !== currentLibrary || document.querySelector('dialog[open]')) return;
    pendingProject.value = project;
    library.value.show('open');
  } catch {
    if (request === projectRequest && library.value === currentLibrary) ElMessage.error(t('setFileError'));
  }
};

const openProject = () => {
  openSet(pendingProject.value);
};

// 导入 JSON 数据
let importRequest = 0;
const importData = () => {
  const request = ++importRequest;
  const revision = editRevision;
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (request !== importRequest || revision !== editRevision) return;
      if (parsed?.format === 'yugioh-card-set' || Array.isArray(parsed)) {
        ElMessage.warning(t('useOpenSet'));
        return;
      }
      const data = readCardFile(parsed, getCardEntry(form.card).demo);
      const previous = readDraft();
      replaceForm(data);
      previousCard.value = previous;
      updateCard();
      ElMessage.success(t('importSuccess'));
    } catch (error) {
      if (request === importRequest && revision === editRevision) {
        ElMessage.error(t(error instanceof SyntaxError ? 'importError' : 'noImport'));
      }
    }
  };
  input.click();
};

// 排版滑杆拖动预览：每帧最多刷新一次画布，且不写 JSON 编辑器。
// 指针移动频率高于渲染帧率，逐次刷新会排队堆积成卡顿；写 JSON 又会序列化整张卡。
let sliderFrame = 0;
const onSliderInput = () => {
  cancelSearch();
  if (sliderFrame) {
    return;
  }
  sliderFrame = requestAnimationFrame(() => {
    sliderFrame = 0;
    cardLeaf.value?.setData(buildCardData());
  });
};

// 只处理真实文件，文本拖放、普通粘贴和输入框的快捷键仍由浏览器处理。
const onDragOver = event => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  dragging.value = showImage.value && !document.querySelector('dialog[open]');
  event.dataTransfer.dropEffect = dragging.value ? 'copy' : 'none';
};

const onDragLeave = event => {
  if (!event.currentTarget.contains(event.relatedTarget)) dragging.value = false;
};

const onDrop = event => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  dragging.value = false;
  if (!showImage.value || document.querySelector('dialog[open]')) return;
  artworkInput.value?.loadFile(event.dataTransfer.files[0]);
};

const onPaste = event => {
  if (!showImage.value || event.defaultPrevented || event.target.closest?.('dialog, input, textarea, [contenteditable]')) return;
  const file = Array.from(event.clipboardData?.files || []).find(item => item.type.startsWith('image/'));
  if (file) {
    event.preventDefault();
    artworkInput.value?.loadFile(file);
  }
};

const onShortcut = event => {
  if (event.defaultPrevented || event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey)) return;
  const key = event.key.toLowerCase();
  if (!['z', 'y', 's'].includes(key)) return;
  if (key !== 's' && event.target.closest?.('input, textarea, [contenteditable], .cm-editor')) return;
  event.preventDefault();
  if (event.repeat || document.querySelector('dialog[open]')) return;
  if (key !== 's') move(key === 'y' || event.shiftKey);
  else if (studio.value && !event.shiftKey) saveProject();
  else exportImage();
};

// 连接箭头
const toggleArrow = val => {
  const arr = [...formData.arrowList];
  const idx = arr.indexOf(val);
  if (idx > -1) {
    arr.splice(idx, 1);
  } else {
    arr.push(val);
  }
  formData.arrowList = arr;
  updateCard();
};

// 构建 ygotoken 卡图 URL（三环境：DEV 代理 / HTTPS 用 weserv 桥接 / HTTP·EXE 直连）
function getYgotokenImageUrl(cid) {
  if (!cid) return '';
  if (import.meta.env.DEV) {
    // 开发环境：Vite 代理转发到 ygotoken，避免 CORS
    return `/ygotoken-img/webp/${cid}.webp`;
  }
  // 其余环境统一经 weserv：直连源不带 CORS 头，图片能显示但画不进 canvas
  return `https://images.weserv.nl/?url=www.ygotoken.com/images/webp/${cid}.webp`;
}

// 探测卡图能否真正加载，供多源回退使用；超时按不可用处理，避免卡住后续候选。
const probeImage = url => new Promise(resolve => {
  const img = new Image();
  let settled = false;
  const finish = ok => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    img.onload = null;
    img.onerror = null;
    resolve(ok);
  };
  const timer = setTimeout(() => {
    // 超时后中断仍在进行的下载，避免占用连接
    img.src = '';
    finish(false);
  }, 8000);
  img.onload = () => finish(true);
  img.onerror = () => finish(false);
  img.src = url;
});

const lookup = createCardSearch(import.meta.env.DEV
  ? '/ygotoken-api/api/cards'
  : window.location.protocol === 'https:' ? 'https://www.ygotoken.com/api/cards' : 'http://www.ygotoken.com/api/cards');

// 卡图回退探测独立于检索中止：updateCard() 会取消 currentSearch，
// 若复用同一个 AbortSignal，回退刚发起就被中止。
let imageResolveToken = 0;

const search = async (source, selectedPassword) => {
  if (updateTimer) updateCard();
  const silent = source === 'language';
  const query = String(source === 'name' ? nameSearchKeyword.value : formData.password || '').trim();
  cancelSearch();
  const controller = new AbortController();
  currentSearch = controller;
  searchSource.value = source;
  try {
    const result = await lookup({
      source: selectedPassword ? 'password' : source,
      query: selectedPassword || query,
      language: formData.language,
      nameSource: nameSource.value,
    }, controller.signal);
    if (controller.signal.aborted) return;
    if (result.matches) {
      matches.value = result.matches;
      return;
    }
    if (result.warning) {
      if (!silent) ElMessage.warning(t(result.warning));
      return;
    }
    if (silent) {
      translateFields(lastLookup, result.data);
      lastLookup = result.data;
      updateCard();
      return;
    }
    if (!isYugioh.value && (result.data.type === 'pendulum' ||
      ['synchro', 'xyz', 'link'].includes(result.data.cardType))) {
      ElMessage.warning(t('unsupportedFrame'));
      return;
    }
    // 卡密、卡名、属性和卡图一起提交，避免慢响应把两次搜索的内容拼在一起。
    const previous = readDraft();
    typeChoices = {};
    lastLookup = result.data;
    artworkRevision.value++;
    originalArt.value = '';
    if (isYugioh.value) {
      formData.pendulumScaleRight = null;
    }
    // 先留空，探测出可用地址再写入：直接写 ygotoken 会让新卡先加载失败一次并弹出提示。
    Object.assign(formData, result.data, { image: '' });
    const imageCandidates = buildCardImageCandidates({
      cid: result.cid,
      password: formData.password,
      dev: import.meta.env.DEV,
    });
    const imageToken = ++imageResolveToken;
    resolveCardImage(imageCandidates, probeImage).then(url => {
      // 探测期间可能已切换卡片，过期结果不再写回
      if (imageToken !== imageResolveToken) return;
      // 用户在等待期间手动设置过图片，不覆盖
      if (formData.image !== '') return;
      if (!url) {
        // 所有来源都取不到时明确告知，而不是留一个空卡框
        ElMessage.warning(t('noImage'));
        return;
      }
      formData.image = url;
      updateCard();
    });
    previousCard.value = previous;
    if (source === 'name') nameSearchKeyword.value = '';
    updateCard();
    // 异画候选随检索直接渲染，由缩略图自身的加载结果决定去留
    artworkCid.value = result.cid || 0;
    ElMessage.success(formData.name);
  } catch {
    if (!silent && !controller.signal.aborted) {
      ElMessage.error(t(source === 'random' ? 'randomFail' : 'networkError'));
    }
  } finally {
    if (controller === currentSearch) {
      currentSearch = null;
      searchSource.value = '';
    }
  }
};

// JSON 编辑器 → 表单 单向同步
watch(() => jsonData.value, newVal => {
  // jsonData 由表单同步写入时与快照完全一致，直接跳过：
  // 否则每次输入都会 delete + assign 重建整个 formData，触发全量重算并打断输入框状态
  if (!jsonEditorOpen.value || newVal === jsonSnapshot) return;
  try {
    const data = readCardFile(JSON.parse(newVal), getCardEntry(form.card).demo);
    replaceForm(data, data.image === formData.image ? originalArt.value : '', lastLookup);
    cardLeaf.value?.setData(buildCardData());
  } catch {
    // 编辑过程中暂时无效的 JSON 不影响当前预览。
  }
});

// 一键注音：把卡名与描述转成 [汉字(假名)] 语法，渲染层直接显示注音。
// 读音来自常用词表与常用汉字表，专有名词仍需人工核对。
const PHONETIC_FIELDS = ['name', 'effect', 'description', 'pendulumDescription'];
const autoPhonetic = async () => {
  const revision = editRevision;
  const { hasRuby, toRubyText } = await import('@/utils/ruby');
  if (editRevision !== revision) return;
  const previous = readDraft();
  let changed = 0;
  PHONETIC_FIELDS.forEach(key => {
    const raw = formData[key];
    if (!raw || typeof raw !== 'string' || hasRuby(raw)) {
      return;
    }
    const converted = toRubyText(raw);
    if (converted !== raw) {
      formData[key] = converted;
      changed += 1;
    }
  });
  if (!changed) {
    ElMessage.info(t('phoneticNothing'));
    return;
  }
  updateCard();
  previousCard.value = previous;
  ElMessage.success(t('phoneticApplied'));
};
</script>

<style lang="scss" scoped>
.yugioh-card-container {
  --el-border-radius-base: 7px;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f0f2f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}

.main-row {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}

// 左侧预览区。使用自动外边距，放大后左上角仍可滚动到达。
.card-preview {
  flex: 1;
  container-type: inline-size;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: radial-gradient(#c6d5e8 0.8px, transparent 1px) 0 0 / 18px 18px, #f0f5fc;
}

.restore-card {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  padding: 5px 12px;
  background: var(--el-color-primary-light-9);
  font-size: 13px;
  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .el-button { margin: 0; }
}

.card-canvas {
  flex: 1;
  overflow: auto;
  display: flex;
  padding: 24px;
  min-height: 0;

  .card-view {
    position: relative;
    margin: auto;
    flex: none;
    box-shadow: 0 12px 26px -7px #14284650, 0 2px 6px #14284622;
    border-radius: 2%;
  }
}

.preview-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  flex: none;
  gap: 6px;
  padding: 9px 12px;
  border-top: 1px solid var(--el-border-color-lighter);
  background: #fff;

  .zoom-controls,
  .action-toolbar,
  .export-controls {
    display: flex;
    align-items: center;
    gap: inherit;
  }

  .zoom-controls {
    margin-right: auto;
    flex-direction: column;
    gap: 4px;
  }

  .el-button {
    height: 30px;
    margin-left: 0;
    padding-inline: 7px;
    font-size: 12px;

    :deep(.el-icon) { font-size: 15px; }
  }

  .zoom-text {
    font-variant-numeric: tabular-nums;
    min-width: 68px;
    .el-icon { margin-left: 4px; }
  }

  :deep(.el-select__wrapper) { min-height: 30px; }
}

@container (min-width: 1060px) {
  .preview-toolbar {
    gap: 8px;
    padding: 12px 16px;
    .zoom-controls { flex-direction: row; gap: 10px; }
    .el-button { font-size: 13px; }
  }
}

@container (max-width: 810px) {
  .preview-toolbar {
    padding: 9px;
    .action-toolbar {
      order: -1;
      width: 100%;
      justify-content: flex-end;
    }
  }
}

@container (max-width: 600px) {
  .preview-toolbar {
    .action-toolbar {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .el-button {
      padding: 6px;
      min-height: 32px;
      height: auto;
      white-space: normal;
    }
    .png-size { font-size: 11px; }
  }
}

@container (400px < width <= 600px) {
  .preview-toolbar .action-toolbar.single:not(.compact) {
    grid-template-columns: 1.4fr repeat(4, minmax(0, 1fr));
  }
}

@container (max-width: 400px) {
  .preview-toolbar .action-toolbar.single:not(.compact) .el-button:nth-of-type(4) {
    grid-column: 2;
  }
}

@container (max-width: 355px) {
  .preview-toolbar {
    .el-button { padding-inline: 4px; }
    .export-controls .el-button:not(.is-loading) :deep(.el-icon) { display: none; }
    .export-controls .el-button:not(.is-loading) :deep(.el-icon + span) { margin-left: 0; }
  }
}

// 右侧参数面板
.param-panel {
  width: clamp(380px, 29vw, 440px);
  flex-shrink: 0;
  background: #fff;
  border-left: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.param-header {
  flex: none;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 12px 20px;
  background: var(--panel);
  color: var(--ink);
  border-bottom: 1px solid var(--edge);
  h1 {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 21px;
    margin: 0;
    letter-spacing: .5px;
    span { padding-left: 8px; margin-left: 4px; border-left: 1px solid var(--edge); font: 500 14px Georgia, serif; }
  }
  .locale-button { padding-inline: 6px; }
  .set-file-actions { display: flex; }
}

.history-actions {
  display: flex;
  button {
    padding: 6px;
    display: flex;
    font-size: 16px;
    background: transparent;
    color: var(--ink);
    border: 0;
    border-radius: 6px;
    cursor: pointer;
    &:disabled { opacity: .35; cursor: default; }
    &:enabled:hover { background: var(--el-color-primary-light-9); color: var(--el-color-primary-dark-2); }
  }
}

.mode-switch {
  display: flex;
  padding: 3px;
  gap: 3px;
  border-radius: 10px;
  background: #e8eef8;
  button {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px 14px;
    border-radius: 7px;
    font: inherit;
    font-size: 13px;
    cursor: pointer;
    border: 0;
    background: transparent;
    color: var(--secondary-ink);
    &[aria-pressed=true] {
      color: var(--el-color-primary-dark-2);
      background: #fff;
      box-shadow: 0 1px 4px #153d7422;
      font-weight: 600;
    }
  }
}
.toolbar-spacer { flex: 1; }
.studio {
  .param-panel { border-color: var(--edge); }
  .field:not(.field-effect) { margin-bottom: 15px; }
  .field .field-label { color: var(--secondary-ink); font-size: 13px; text-align: left; }
  .field.field-effect .field-label { text-align: left; }
  .field-effect { border-top: 1px solid var(--edge); padding-top: 14px; }
  .preview-toolbar { border-color: var(--edge); }
  .set-card-name {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: transparent;
    padding: 0;
    margin: 0 0 20px;
    border: none;
    gap: 8px;
    color: var(--ink);
    cursor: pointer;
    text-align: left;
    strong { font-size: 20px; line-height: 1.35; }
    span {
      display: flex;
      flex: none;
      align-items: center;
      padding: 7px 10px;
      gap: 5px;
      color: var(--el-color-primary-dark-2);
      background: var(--el-color-primary-light-9);
      font-size: 13px;
      border-radius: 7px;
    }
    &:hover span { background: var(--el-color-primary-light-8); }
  }
}
.reference-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 8px;
  font-size: 12px;
  color: var(--secondary-ink);
  button {
    color: var(--el-color-primary-dark-2);
    background: var(--el-color-primary-light-9);
    border-radius: 5px;
    padding: 6px;
    border: 0;
    cursor: pointer;
    &:hover { text-decoration: underline; }
  }
}
.credits {
  border: 1px solid var(--edge);
  border-radius: 12px;
  padding: 24px;
  width: min(90vw, 610px);
  color: var(--ink);
  .el-button { float: right; }
  h2 { margin: 6px 0 20px; font-size: 19px; }
  a { color: var(--el-color-primary-dark-2); }
  pre { white-space: pre-wrap; font: 12px/1.5 monospace; }
  &::backdrop { background: #14284653; }
}

// 顶部卡片类型栏
.card-type-bar {
  display: flex;
  gap: 4px;
  padding: 8px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;

  .card-type-item {
    flex: 1;
    padding: 8px 4px;
    text-align: center;
    font-size: 12px;
    color: #606266;
    cursor: pointer;
    border-radius: 6px;
    transition: all 0.2s ease;
    font-weight: 500;

    &:hover {
      color: var(--el-color-primary-dark-2);
      background: var(--el-color-primary-light-9);
    }

    &.active {
      background: var(--action-blue);
      color: #fff;
      box-shadow: 0 2px 4px var(--el-color-primary-light-7);
      font-weight: 600;
    }
  }
}

.png-size {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #566781;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;

  &.limited { color: #9b5b0b; }
}

// 页面底部 API 来源声明
.site-footer {
  padding: 8px 16px;
  font-size: 12px;
  color: #606266;
  text-align: center;
  border-top: 1px solid #e4e7ed;
  background: #fff;

  button { cursor: pointer; border: 0; background: transparent; padding: 0; font: inherit; }
  a, button {
    color: var(--el-color-primary-dark-2);
    text-decoration: none;

    &:hover { text-decoration: underline; }
  }
}

// 字段（标签在左，控件在右）
.field {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  min-height: 32px;

  // 大字段：标签在上，控件在下（卡图、连接箭头等）
  &.field-block {
    flex-direction: column;
    align-items: stretch;

    .field-label {
      width: 100%;
      text-align: left;
      margin-bottom: 6px;
    }
  }

  // 效果区特殊布局：标签+开关同行
  &.field-effect {
    align-items: flex-start;
    min-height: auto;
    flex-direction: column;

    .effect-header {
      display: flex;
      align-items: center;
      width: 100%;
      margin-bottom: 4px;

      .field-label {
        width: 56px;
        text-align: right;
        margin-right: 8px;
      }

      .switch-group {
        flex: 1;
        justify-content: flex-end;
      }
    }

    .el-textarea {
      width: 100%;
    }
  }

  .field-label {
    flex-shrink: 0;
    width: 56px;
    font-size: 12px;
    color: #63718a;
    text-align: right;
    line-height: 1.4;
  }

  > *:not(.field-label) {
    flex: 1;
    min-width: 0;
  }

  // 密码行：输入 + 搜索按钮
  .password-row {
    display: flex;
    gap: 6px;

    .el-input {
      flex: 1;
      min-width: 0;
    }

    .el-button {
      flex-shrink: 0;
    }
  }

  // 卡名搜索：候选列表在输入行内换行，左边缘与输入框自动对齐。
  // 用 & 拼接，因为 field-search 加在 .field 自身而不是子元素上。
  &.field-search {
    align-items: flex-start;

    .field-label {
      // 与 32px 高的输入框顶边对齐，文字垂直居中
      line-height: 32px;
    }

    .password-row {
      flex: 1;
      min-width: 0;
      flex-wrap: wrap;
    }

    .search-matches {
      flex-basis: 100%;
      margin-top: 6px;
      margin-bottom: 0;
    }
  }

  .el-radio-group {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;

    :deep(.el-radio-button__inner) {
      width: 100%;
      padding: 8px 3px;
      font-size: 13px;
      white-space: normal;
    }
  }
  .type-buttons {
    :deep(.el-radio-button__inner) {
      display: flex;
      gap: 3px;
      padding: 5px 2px;
      justify-content: center;
      align-items: center;
      min-height: 32px;
    }
    img { width: 18px; height: 18px; }
  }

  .switch-group,
  .switch-item {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    color: var(--el-text-color-regular);
    font-size: 12px;
  }

  .color-row {
    display: flex;
    align-items: center;
    gap: 8px;

    .color-tip {
      font-size: 11px;
      color: #63718a;
    }
  }

  // slider 含数值显示
  &.field-slider {
    align-items: flex-start;
    min-height: 44px;

    .field-label {
      margin-top: 4px;
    }

    .slider-wrap {
      flex: 1;
      padding: 0 9px;
      .slider-val {
        display: block;
        font-size: 11px;
        color: #63718a;
        text-align: right;
      }
    }
  }

  .stat-controls {
    display: flex;
    align-items: center;
    gap: 6px;

    .el-input-number {
      flex: 1;
      min-width: 0;
    }

    .el-button {
      min-width: 34px;
      height: 30px;
      margin: 0;
      padding-inline: 6px;
    }
  }

  &.zoom-field {
    gap: 16px;

    output {
      flex: none;
      width: 40px;
      font-size: 12px;
      text-align: right;
      color: var(--el-text-color-regular);
      font-variant-numeric: tabular-nums;
    }
  }
}

.astral-hint {
  margin: 0 0 12px;
  color: var(--el-text-color-regular);
  font-size: 12px;
  line-height: 1.6;
}

.param-panel:lang(en) .field:not(.field-block) .field-label {
  width: 74px;
}

// 两列布局
.field-row {
  display: flex;
  gap: 12px;
  margin-bottom: 10px;

  .field {
    flex: 1;
    margin-bottom: 0;
  }
}

// 自定义字体导入
.custom-font-list {
  padding-top: 2px;
  padding-left: 12px;
}

.custom-font-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 12px;

  .custom-font-label {
    flex-shrink: 0;
    width: 56px;
    color: #63718a;
    text-align: right;
  }

  .custom-font-name {
    width: 0;
    flex: 1;
    min-width: 0;
    padding: 0 8px;
    line-height: 24px;
    border-radius: 4px;
    background: #f5f7fa;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #606266;

    &.empty {
      color: #c0c4cc;
    }
  }

  .custom-font-btns {
    flex-shrink: 0;
    display: flex;
    gap: 0;

    .invisible {
      visibility: hidden;
    }
  }
}

.custom-font-hint {
  font-size: 11px;
  color: #c0c4cc;
  padding-left: 64px;
}

// 对齐图标
.align-icon {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 1px solid currentColor;
  position: relative;
  flex-shrink: 0;

  &::before {
    content: '';
    position: absolute;
    top: 1px;
    left: 1px;
    right: 1px;
    height: 1px;
    background: currentColor;
  }

  &.align-left::before { width: 6px; right: auto; }
  &.align-center::before { width: 8px; left: 1px; right: 1px; }
  &.align-right::before { width: 6px; left: auto; }
}

.drop-overlay {
  position: fixed;
  z-index: 3000;
  inset: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  pointer-events: none;
  background: #ecf5ffec;
  border: 2px dashed var(--el-color-primary);
  border-radius: 12px;
  color: var(--el-color-primary-dark-2);
  font-size: 18px;
  font-weight: 600;
}

.attribute-options {
  display: grid;
  grid-template-columns: repeat(var(--symbol-count), minmax(0, 1fr));
  gap: 2px;

  label {
    position: relative;
    display: grid;
    place-items: center;
    padding: 3px;
    height: 34px;
    border: 1px solid transparent;
    border-radius: 6px;
    color: #687991;
    cursor: pointer;

    &.selected, &:hover {
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
      color: var(--el-color-primary-dark-2);
    }
    &:focus-within { outline: 2px solid var(--el-color-primary); }
  }
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
  img { width: 100%; max-width: 26px; }
  &.spell-trap-icons {
    label { padding: 4px 1px; height: auto; min-height: 36px; }
    img { width: 24px; height: 24px; }
    .el-icon { height: 24px; font-size: 17px; }
    small { margin-top: 4px; font-size: 11px; }
    label.selected { font-weight: 600; }
  }
}

.scale-row {
  display: flex;
  align-items: center;
  gap: 6px;
  .el-input-number { flex: 1; min-width: 0; }
  .el-button { padding: 8px; }
  :deep(.el-input__wrapper) { padding-inline: 6px 36px; }
}

.field.pendulum-zoom {
  gap: 12px;
  .el-button { flex: none; min-width: 28px; }
}

.search-matches {
  margin-bottom: 14px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
  overflow: hidden;
  font-size: 13px;

  .matches-header, .matches-list button {
    display: flex;
    width: 100%;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    padding-left: 12px;
    color: #425675;
    background: #f5f8fc;
  }
  .matches-list {
    max-height: 190px;
    overflow: auto;
    // 让滚动条占位固定，列表项宽度不会因出现滚动条而缩进
    scrollbar-gutter: stable;
  }
  .matches-list button {
    cursor: pointer;
    border: none;
    border-top: 1px solid var(--el-border-color-lighter);
    text-align: left;
    padding: 10px 12px;
    background: white;
    white-space: nowrap;

    &:hover, &:focus-visible { background: var(--el-color-primary-light-9); }
    .match-name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .match-code {
      flex: none;
      width: 76px;
      color: #63718a;
      text-align: right;
      font-variant-numeric: tabular-nums;
    }
  }
  .matches-header { padding-right: 20px; }
}

// 连接箭头网格
.arrow-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;

  .arrow-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6px;
    border: 1px solid #e4e7ed;
    border-radius: 6px;
    cursor: pointer;
    transition: color 0.2s, background-color 0.2s, border-color 0.2s;
    color: #63718a;
    background: #f5f7fa;

    &:hover {
      color: var(--el-color-primary-dark-2);
      border-color: var(--el-color-primary-light-8);
    }

    &.active {
      color: #fff;
      background: var(--action-blue);
      border-color: var(--el-color-primary);
    }

    &--center {
      cursor: default;
    }

    .arrow-svg {
      width: 24px;
      height: 24px;
    }
  }
}

// JSON 编辑区
.json-section {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px dashed #e4e7ed;

  summary {
    cursor: pointer;
    font-size: 12px;
    color: #63718a;
    padding: 4px 0;
    user-select: none;

    &:hover {
      color: var(--el-color-primary-dark-2);
    }
  }
}

// 滚动条美化
.card-canvas::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.card-canvas::-webkit-scrollbar-thumb {
  background: #dcdfe6;
  border-radius: 3px;
}

.card-canvas::-webkit-scrollbar-thumb:hover {
  background: #c0c4cc;
}

@media (max-width: 1380px) {
  .param-header {
    gap: 8px;
    h1 span, .language-label { display: none; }
  }
}
@media (max-width: 1150px) {
  .param-header {
    .set-file-actions .el-button { padding: 6px; margin: 0 2px; font-size: 12px; }
    .mode-switch button { padding-inline: 8px; }
  }
}

@media (max-width: 900px) {
  .param-header {
    padding: 10px 12px;
    flex-wrap: wrap;
    gap: 8px;
    h1 { font-size: 18px; }
    .mode-switch button { padding-inline: 10px; }
  }
  .yugioh-card-container {
    height: auto;
    min-height: 100vh;
    overflow: visible;
  }

  .main-row {
    flex-direction: column;
    overflow: visible;
  }

  .card-preview {
    flex: none;
  }

  .card-canvas {
    flex: none;
    height: clamp(280px, 54svh, 680px);
    padding: 16px;
  }

  .param-panel {
    width: 100%;
    border-left: 0;
    border-top: 1px solid var(--el-border-color);
    overflow: visible;
  }

}

@media (max-width: 900px) {
  .param-header {
    .mode-switch { order: 3; width: 100%; }
    .set-file-actions, .push-set { order: 4; }
    .mode-switch button { flex: 1; justify-content: center; }
    .set-file-actions .el-button {
      padding: 6px;
      margin: 0;
      border: none;
      background: transparent;
      font-size: 12px;
      color: var(--ink);
    }
    .locale-button { padding: 3px; }
    .set-file-actions .new-set :deep(span) { display: none; }
  }
  .studio .card-canvas { height: clamp(280px, 50svh, 580px); }
}
@media (max-width: 735px) {
  .param-header {
    .set-file-actions { justify-content: space-evenly; width: 100%; }
    .push-set { order: 2; padding-inline: 5px; font-size: 12px; }
    .mode-switch { order: 3; }
  }
}
@media (max-width: 460px) {
  .param-header .push-set { order: 4; width: 100%; height: 28px; }
}
@media (max-width: 520px) {
  .param-header {
    gap: 4px;
    .set-file-actions .el-button:not(.new-set) :deep(.el-icon) { display: none; }
    .set-file-actions :deep(.el-icon + span) { margin: 0; }
    h1 { font-size: 16px; gap: 4px; }
    h1 img { width: 24px; height: 24px; }
  }
}

@media (max-width: 640px) {
  .param-header { padding: 10px 12px; }
  .card-type-item { min-width: 0; }
  .field .color-row { flex-wrap: wrap; }
}

</style>
