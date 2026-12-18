<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { uiLanguage } from '@/i18n'
import { authStore } from '@/stores/auth'
import { available, directory, enter, shortcuts, signedIn } from '@/lib/publicNavigation'
import PublicHeader from '@/components/PublicHeader.vue'
import DialogPanel from '@/components/DialogPanel.vue'
import releases from '@/data/releases.json'
import studyPhoto from '@/assets/seaside-study.jpg'
import { posts } from '@/data/blog'

const HomeWorkspacePreview = defineAsyncComponent(() => import('@/components/HomeWorkspacePreview.vue'))
const t = (zh: string, en: string) => uiLanguage.value === 'en' ? en : zh
const updates = releases.releases.slice(0, 3)
const preview = ref(false)
const hasStudyLinks = computed(() => shortcuts.value.some(item => item.to !== '/app/mail'))
const header = ref<InstanceType<typeof PublicHeader>>()
onMounted(() => { void authStore.ensureUser() })
</script>

<template>
  <div id="introduction" class="reading-home">
    <PublicHeader ref="header" />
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
        <p>{{ t('想找其他工具？浏览', 'Looking for another tool? Browse the ') }}<a href="#collection">{{ t('功能索引', 'tool index') }}</a>{{ t('，或按 ', ' or press ') }}<button class="inline" @click="header?.openSearch()">Ctrl K</button>{{ t(' 搜索。', ' to search.') }}</p>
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
      <section class="news" aria-labelledby="recent-posts">
        <h2 id="recent-posts"><RouterLink to="/blog">{{ t('最新文章', 'Latest posts') }}</RouterLink></h2>
        <ul>
          <li v-for="post in posts.slice(0, 3)" :key="post.slug">
            <time :datetime="post.date">{{ post.date }}</time>
            <RouterLink :to="'/blog/' + post.slug">{{ post.title[uiLanguage] }}</RouterLink>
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
    <DialogPanel v-if="preview" :title="t('工作台预览', 'Workspace preview')" @close="preview = false"><HomeWorkspacePreview /></DialogPanel>
  </div>
</template>

<style scoped src="@/styles/home.css"></style>
