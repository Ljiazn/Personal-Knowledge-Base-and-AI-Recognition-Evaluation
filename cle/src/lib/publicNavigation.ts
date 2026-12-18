import { computed } from 'vue'
import { authStore } from '@/stores/auth'
import { canVisit, mainItems } from '@/lib/navigation'

export const signedIn = computed(() => !!authStore.state.user)
export const enter = computed(() => signedIn.value ? (authStore.has('dashboard:read') ? '/app/home' : '/app/settings') : '/login')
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
    ['/blog', '博客', 'Blog'], ['/docs#first-session', '快速开始', 'Quick start'], ['/docs#interactive-notes', '实验配置', 'Experiment setup'],
    ['/app/settings?section=ai', '个人 AI', 'Personal AI'], ['/updates', '版本与更新', 'Version history'],
  ] },
] as const
export function available(to: string) {
  const item = mainItems.find(item => item.to === to.split('?')[0])
  return !item || !authStore.state.user || canVisit(item, authStore.state.user.permissions)
}
export const directory = computed(() => sections.map(section => ({
  ...section, links: section.links.filter(([to]) => available(to)),
})).filter(section => section.links.length))
export const shortcuts = computed(() => [
  { to: '/app/mail', icon: 'mail', zh: '站内信箱', en: 'Inbox' },
  { to: '/app/notes', icon: 'note', zh: '我的笔记', en: 'Notes' },
  { to: '/app/vocabulary', icon: 'book', zh: '背单词', en: 'Vocabulary' },
  { to: '/app/code-lab', icon: 'terminal', zh: '代码可视化', en: 'Code lab' },
  { to: '/app/upload', icon: 'images', zh: '识别实验', en: 'Image lab' },
].filter(item => available(item.to)))
