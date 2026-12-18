<script setup lang="ts">
import { computed, watch, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { uiLanguage, uiText } from '@/i18n'
import { directory, shortcuts, enter, signedIn } from '@/lib/publicNavigation'
import { themeStore } from '@/stores/theme'
import LanguageToggle from '@/components/LanguageToggle.vue'
import MotionToggle from '@/components/MotionToggle.vue'
import AppIcon from '@/components/AppIcon.vue'
import DialogPanel from '@/components/DialogPanel.vue'

const route = useRoute()
const home = computed(() => route.path === '/')
const t = (zh: string, en: string) => uiLanguage.value === 'en' ? en : zh
const expanded = ref(false)
const menuButton = ref<HTMLButtonElement>()
function closeMenu() {
  if (expanded.value) {
    expanded.value = false
    menuButton.value?.focus()
  }
}
function leaveHeader(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) expanded.value = false
}
const search = ref(false)
const query = ref('')
const toolList = ref<HTMLUListElement>()
const toolInput = ref<HTMLInputElement>()
const hits = computed(() => directory.value.flatMap(group => group.links.filter(([to, zh, en]) =>
  [zh, en, group.zh, group.en, to].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())
)))
function openSearch() {
  expanded.value = false
  query.value = ''
  search.value = true
}
function moveInSearch(event: KeyboardEvent) {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
  const links = Array.from(toolList.value?.querySelectorAll('a') ?? [])
  if (!links.length) return
  event.preventDefault()
  const current = links.findIndex(link => link === event.target)
  const next = current + (event.key === 'ArrowDown' ? 1 : -1)
  if (next === -1 || next === links.length) toolInput.value?.focus()
  else links[next < 0 ? links.length - 1 : next]?.focus()
}
function shortcut(event: KeyboardEvent) {
  if (event.isComposing || event.defaultPrevented || event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return
  event.preventDefault()
  if (!search.value && !document.querySelector('dialog[open], [aria-modal=true]')) openSearch()
}
defineExpose({ openSearch })
watch(() => route.fullPath, () => {
  expanded.value = false
  search.value = false
})
onMounted(() => window.addEventListener('keydown', shortcut))
onBeforeUnmount(() => window.removeEventListener('keydown', shortcut))
</script>

<template>
    <header class="masthead" @keydown.esc="closeMenu" @focusout="leaveHeader">
      <div class="column">
        <RouterLink v-if="!home" to="/" class="site-title">{{ uiText('个人知识库') }}</RouterLink>
        <nav v-else class="shortcuts" :aria-label="t('常用功能', 'Shortcuts')">
          <RouterLink v-for="item in shortcuts" :key="item.to" :to="item.to"
            :title="t(item.zh, item.en)" :aria-label="t(item.zh, item.en)">
            <AppIcon :name="item.icon" :size="27" />
          </RouterLink>
        </nav>
        <nav id="main-links" class="page-links" :class="{ expanded }" :aria-label="uiText('首页导航')" @click="expanded = false">
          <RouterLink to="/">{{ uiText('首页') }}</RouterLink>
          <RouterLink to="/blog" :class="{ 'blog-active': route.name === 'blog-post' }">{{ t('博客', 'Blog') }}</RouterLink>
          <RouterLink to="/docs">{{ t('使用指南', 'Guide') }}</RouterLink>
          <RouterLink to="/models">{{ uiText('模型目录') }}</RouterLink>
          <RouterLink :to="enter">{{ signedIn ? uiText('工作台') : t('登录', 'Sign in') }}</RouterLink>
        </nav>
        <div class="tools">
          <button type="button" class="search-trigger" :aria-label="t('搜索功能', 'Find a tool')" aria-keyshortcuts="Control+k Meta+k" @click="openSearch">
            <span>ctrl k</span><AppIcon name="search" :size="17" />
          </button>
          <LanguageToggle />
          <MotionToggle />
          <button type="button" :aria-label="uiText(themeStore.isDark() ? '切换到浅色' : '切换到暗色')" @click="themeStore.toggle()">
            <AppIcon :name="themeStore.isDark() ? 'sun' : 'moon'" :size="18" />
          </button>
          <button ref="menuButton" type="button" class="nav-trigger" aria-controls="main-links" :aria-expanded="expanded"
            :aria-label="t('切换导航菜单', 'Toggle navigation')" @click="expanded = !expanded"><AppIcon name="menu" :size="23" /></button>
        </div>
      </div>
    </header>
    <DialogPanel v-if="search" :title="t('搜索功能', 'Find a tool')" @close="search = false">
      <div class="tool-search" @keydown.up="moveInSearch" @keydown.down="moveInSearch">
        <input ref="toolInput" v-model="query" type="search" class="field-input" autofocus maxlength="80"
          :placeholder="t('输入功能名称，如「笔记」', 'Type a tool name, e.g. notes')" :aria-label="t('功能名称', 'Tool name')"
          @keydown.esc="query && ($event.preventDefault(), query = '')"
          @keydown.enter="!$event.isComposing && hits[0] && $router.push(hits[0][0])" />
        <p v-if="hits.length" class="key-hint">{{ t('↑ ↓ 选择功能，回车打开', '↑ ↓ to select, Enter to open') }}</p>
        <ul ref="toolList" @click="search = false"><li v-for="[to, zh, en] in hits" :key="to"><RouterLink :to="to">{{ t(zh, en) }}</RouterLink></li></ul>
        <p v-if="!hits.length" role="status">{{ t('没有匹配的功能。', 'No matching tools.') }} <button class="inline" @click="query = ''">{{ t('清空筛选', 'Clear search') }}</button></p>
      </div>
    </DialogPanel>
</template>

<style scoped>
.masthead { font: 300 16px/1.5 Roboto, "Segoe UI", "Microsoft YaHei", sans-serif; }
.masthead .site-title { font-size: 20px; margin-right: auto; white-space: nowrap; }
.masthead a, .tool-search a { text-decoration: none; }
.tool-search a, .tool-search button { color: var(--green); }
.tool-search a:hover, .tool-search button:hover { text-decoration: underline; }
.column { width: min(926px, calc(100% - 30px)); margin-inline: auto; }
.inline, .tools button { padding: 0; border: 0; font: inherit; background: none; cursor: pointer; }
.masthead { position: sticky; top: 0; z-index: 40; border-bottom: 1px solid var(--line-soft); background: var(--paper); }
.masthead .column, .masthead nav, .tools, .tools button, .shortcuts a { display: flex; align-items: center; }
.masthead .column { min-height: 56px; gap: 20px; }
.masthead a, .tools button { color: var(--ink); }
.masthead a:hover, .tools button:hover, .masthead a[aria-current], .masthead .blog-active { color: var(--green); text-decoration: none; }
.shortcuts { gap: 2px; margin-right: auto; }
.shortcuts a { justify-content: center; width: 30px; height: 40px; color: var(--ink-strong); }
.shortcuts a :deep(path) { stroke-width: 2.1; }
.page-links { gap: 16px; font-size: 16px; }
.page-links a { padding: 9px 0; }
.tools { gap: 6px; }
.tools button, .tools :deep(button) { justify-content: center; min-height: 36px; min-width: 31px; width: auto; padding: 0 3px; border: 0; border-radius: 3px; background: none; color: var(--ink); }
.tools :deep(button:hover) { background: var(--hover-paper); color: var(--green); }
.tools .search-trigger { gap: 5px; font-size: 16px; }
.tools button.nav-trigger { display: none; }
.tools :deep(.motion-toggle svg) { width: 18px; }
.tool-search ul { margin-top: 12px; max-height: 43dvh; overflow-y: auto; }
.tool-search a { display: block; padding: 7px 10px; font-size: 15px; }
.tool-search a:is(:hover,:focus-visible) { background: var(--hover-paper); outline-offset: -2px; }
.tool-search p { margin: 15px 0 0; }
.tool-search .key-hint { font-size: 13px; color: var(--muted); }
@media (max-width: 800px) {
  .masthead .column { gap: 10px; }
  .shortcuts { gap: 0; }
  .page-links { gap: 14px; font-size: 14px; }
  .tools { gap: 2px; }
  .search-trigger span { display: none; }
}
@media (max-width: 740px) {
  .masthead .column { flex-wrap: wrap; gap: 0 4px; }
  .tools button.nav-trigger { display: flex; }
  .masthead .page-links { display: none; order: 3; flex-basis: 100%; justify-content: space-between; gap: 8px; }
  .masthead .page-links.expanded { display: flex; }
  .page-links a { padding: 5px 0; }
  .shortcuts a { width: 32px; }
  .page-links { flex-wrap: wrap; }
}
@media (max-width: 350px) {
  .column { width: calc(100% - 28px); }
  .shortcuts a { width: 26px; }
  .tools button, .tools :deep(button) { min-width: 0; padding: 0 4px; }
  .tools { gap: 0; }
}
</style>
