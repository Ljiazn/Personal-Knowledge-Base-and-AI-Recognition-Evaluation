<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { uiLanguage, uiText } from '@/i18n'
import { authStore } from '@/stores/auth'
import { themeStore } from '@/stores/theme'
import { canVisit, mainItems } from '@/lib/navigation'
import LanguageToggle from '@/components/LanguageToggle.vue'
import MotionToggle from '@/components/MotionToggle.vue'
import AppIcon from '@/components/AppIcon.vue'
import DialogPanel from '@/components/DialogPanel.vue'
import releases from '@/data/releases.json'
import studyPhoto from '@/assets/seaside-study.jpg'

const HomeWorkspacePreview = defineAsyncComponent(() => import('@/components/HomeWorkspacePreview.vue'))
const t = (zh: string, en: string) => uiLanguage.value === 'en' ? en : zh
const signedIn = computed(() => !!authStore.state.user)
const enter = computed(() => signedIn.value ? (authStore.has('dashboard:read') ? '/app/home' : '/app/settings') : '/login')
const updates = releases.releases.slice(0, 3)
const sections = [
  { id: 'knowledge', zh: '写作与阅读', en: 'Writing', links: [
    ['/app/notes', '我的笔记', 'Notes'], ['/app/knowledge', '知识库', 'Library'], ['/app/research', '学习资料', 'Study materials'],
  ] },
  { id: 'learning', zh: '英语学习', en: 'English', links: [
    ['/vocabulary-test', '词汇量测试', 'Vocabulary test'], ['/app/vocabulary', '背单词', 'Vocabulary'],
    ['/app/notes?library=%E8%8B%B1%E8%AF%AD%E5%AD%A6%E4%B9%A0', '英语学习库', 'English notebook'],
    ['/app/learning', '学习统计', 'Study statistics'], ['/app/settings?section=workflow', '学习设置', 'Study settings'],
  ] },
  { id: 'recognition', zh: '代码与模型', en: 'Code and AI', links: [
    ['/app/code-lab', '代码可视化', 'Code lab'], ['/app/upload', '识别实验', 'Image lab'], ['/models', '模型目录', 'Models'],
    ['/app/comparisons', '优化对比', 'Comparisons'], ['/app/logs', '调用日志', 'Activity log'], ['/app/downloads', '下载结果', 'Downloads'],
  ] },
  { id: 'method', zh: '使用指南', en: 'Guides', links: [
    ['/docs#first-session', '快速开始', 'Quick start'], ['/docs#interactive-notes', '实验配置', 'Experiment setup'],
    ['/app/settings?section=ai', '个人 AI', 'Personal AI'], ['/updates', '版本与更新', 'Version history'],
  ] },
] as const
function available(to: string) {
  const item = mainItems.find(item => item.to === to.split('?')[0])
  return !item || !authStore.state.user || canVisit(item, authStore.state.user.permissions)
}
const directory = computed(() => sections.map(section => ({
  ...section, links: section.links.filter(([to]) => available(to)),
})).filter(section => section.links.length))
const shortcuts = computed(() => [
  { to: '/app/mail', icon: 'mail', zh: '站内信箱', en: 'Inbox' },
  { to: '/app/notes', icon: 'note', zh: '我的笔记', en: 'Notes' },
  { to: '/app/vocabulary', icon: 'book', zh: '背单词', en: 'Vocabulary' },
  { to: '/app/code-lab', icon: 'terminal', zh: '代码可视化', en: 'Code lab' },
  { to: '/app/upload', icon: 'images', zh: '识别实验', en: 'Image lab' },
].filter(item => available(item.to)))
const preview = ref(false)
const hasStudyLinks = computed(() => shortcuts.value.some(item => item.to !== '/app/mail'))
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
  if (!search.value && !preview.value) openSearch()
}
onMounted(() => {
  void authStore.ensureUser()
  window.addEventListener('keydown', shortcut)
})
onBeforeUnmount(() => window.removeEventListener('keydown', shortcut))
</script>

<template>
  <div id="introduction" class="reading-home">
    <header class="masthead" @keydown.esc="closeMenu" @focusout="leaveHeader">
      <div class="column">
        <nav class="shortcuts" :aria-label="t('常用功能', 'Shortcuts')">
          <RouterLink v-for="item in shortcuts" :key="item.to" :to="item.to"
            :title="t(item.zh, item.en)" :aria-label="t(item.zh, item.en)">
            <AppIcon :name="item.icon" :size="27" />
          </RouterLink>
        </nav>
        <nav id="main-links" class="page-links" :class="{ expanded }" :aria-label="uiText('首页导航')" @click="expanded = false">
          <RouterLink to="/" aria-current="page">{{ uiText('首页') }}</RouterLink>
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
    <main class="column">
      <h1>{{ t('个人知识库', 'Personal Knowledge Base') }}</h1>
      <p class="byline"><RouterLink :to="enter">{{ signedIn ? t('回到工作台', 'Back to my workspace') : t('进入工作台', 'Open workspace') }} <span aria-hidden="true">→</span></RouterLink></p>
      <section class="introduction" :aria-label="t('从这里开始', 'Getting started')">
        <img :src="studyPhoto" width="1086" height="1448" fetchpriority="high" :alt="t('海边窗前的书桌，摊开的笔记本和一杯咖啡', 'An open notebook and coffee at a window overlooking the sea')" />
        <p>{{ t('这里是你记录想法、学习英语和练习编程的地方。第一次来，可以先看看', 'A place to write, learn English and explore code. If you are new here, start with the ') }}<RouterLink to="/docs#first-session">{{ t('使用指南', 'quick start guide') }}</RouterLink>{{ t('，或', ' or ') }}<button class="inline" @click="preview = true">{{ t('试用工作台', 'preview the workspace') }}</button>{{ t('。', '.') }}</p>
        <p v-if="hasStudyLinks">{{ t('选一件今天想做的事。', 'What would you like to do today?') }}</p>
        <ol v-if="hasStudyLinks">
          <li v-if="available('/app/notes')"><RouterLink to="/app/notes">{{ t('写笔记', 'Take notes') }}</RouterLink>{{ t('，把读到的句子、摘录和自己的理解放在一起。', ' and keep excerpts beside your own thoughts.') }}</li>
          <li v-if="available('/app/vocabulary')"><RouterLink to="/app/vocabulary">{{ t('背单词', 'Practise vocabulary') }}</RouterLink>{{ t('，听发音、记搭配，复习快要忘记的词。', ' with audio, collocations and spaced review.') }}</li>
          <li v-if="available('/app/code-lab')"><RouterLink to="/app/code-lab">{{ t('运行代码', 'Run code') }}</RouterLink>{{ t('，逐步观察变量、数组和函数调用的变化。', ' and step through variables, arrays and calls.') }}</li>
          <li v-if="available('/app/upload')"><RouterLink to="/app/upload">{{ t('识别图片', 'Explore images') }}</RouterLink>{{ t('，对照不同模型的结果，保存实验记录。', ', compare model outputs and save your experiments.') }}</li>
        </ol>
        <p>{{ t('不知道从哪本词书开始？试试', 'Unsure which word book to start with? Take the ') }}<RouterLink to="/vocabulary-test">{{ t('词汇量测试', 'vocabulary test') }}</RouterLink>{{ t('。勾选认识的词，或选择英译汉、汉译英，看看哪些词还需要练习。', '. Mark familiar words or translate between English and Chinese to see what to practise next.') }}</p>
        <p>{{ t('测试无需登录，约需 3–10 分钟。', 'No sign-in needed. Allow 3–10 minutes.') }}</p>
        <p>{{ t('想找其他工具？浏览', 'Looking for another tool? Browse the ') }}<a href="#collection">{{ t('功能索引', 'tool index') }}</a>{{ t('，或按 ', ' or press ') }}<button class="inline" @click="openSearch">Ctrl K</button>{{ t(' 搜索。', ' to search.') }}</p>
      </section>
      <section class="news" aria-labelledby="latest">
        <h2 id="latest"><RouterLink to="/updates">{{ t('最近更新', 'Latest updates') }}</RouterLink></h2>
        <ul>
          <li v-for="entry in updates" :key="entry.version">
            <time :datetime="entry.date || undefined">{{ entry.date || t('开发中', 'In progress') }}</time>
            <RouterLink :to="'/updates#v' + entry.version"><span>v{{ entry.version }}</span>{{ entry.title[uiLanguage] }}</RouterLink>
          </li>
        </ul>
      </section>
      <section id="collection" class="directory" aria-labelledby="index-title">
        <h2 id="index-title">{{ t('功能索引', 'Tool index') }}</h2>
        <dl>
          <div v-for="section in directory" :id="section.id" :key="section.id">
            <dt>{{ t(section.zh, section.en) }}</dt>
            <dd><RouterLink v-for="[to, zh, en] in section.links" :key="to" :to="to">{{ t(zh, en) }}</RouterLink></dd>
          </div>
        </dl>
      </section>
    </main>
    <footer><div class="column">
      <span>{{ uiText('个人知识库') }} · <RouterLink to="/updates">v{{ releases.current }}</RouterLink></span>
      <a href="#introduction">{{ uiText('返回顶部 ↑') }}</a>
    </div></footer>
    <DialogPanel v-if="search" :title="t('搜索功能', 'Find a tool')" @close="search = false">
      <div class="tool-search" @keydown.up="moveInSearch" @keydown.down="moveInSearch">
        <input ref="toolInput" v-model="query" type="search" class="field-input" autofocus maxlength="80"
          :placeholder="t('输入功能名称，如「笔记」', 'Type a tool name, e.g. notes')" :aria-label="t('功能名称', 'Tool name')"
          @keydown.esc="query && ($event.preventDefault(), query = '')"
          @keydown.enter="!$event.isComposing && hits[0] && $router.push(hits[0][0])" />
        <p v-if="hits.length" class="key-hint">{{ t('↑ ↓ 选择功能，回车打开', '↑ ↓ to select, Enter to open') }}</p>
        <ul ref="toolList"><li v-for="[to, zh, en] in hits" :key="to"><RouterLink :to="to">{{ t(zh, en) }}</RouterLink></li></ul>
        <p v-if="!hits.length" role="status">{{ t('没有匹配的功能。', 'No matching tools.') }} <button class="inline" @click="query = ''">{{ t('清空筛选', 'Clear search') }}</button></p>
      </div>
    </DialogPanel>
    <DialogPanel v-if="preview" :title="t('工作台预览', 'Workspace preview')" @close="preview = false"><HomeWorkspacePreview /></DialogPanel>
  </div>
</template>

<style scoped src="@/styles/home.css"></style>
