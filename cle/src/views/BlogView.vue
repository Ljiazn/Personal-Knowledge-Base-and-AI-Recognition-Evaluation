<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { uiLanguage, uiLocale } from '@/i18n'
import { posts, topics } from '@/data/blog'
import { articles } from '@/data/articles'

const route = useRoute()
const t = (zh: string, en: string) => uiLanguage.value === 'en' ? en : zh
const current = computed(() => posts.find(post => post.slug === route.params.slug))
const visible = computed(() => posts.filter(post =>
  (!route.query.topic || route.query.topic === post.topic) &&
  (!route.query.year || route.query.year === post.date.slice(0, 4))
))
function date(value: string) {
  return new Intl.DateTimeFormat(uiLocale(), { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value))
}
function minutes(slug: typeof posts[number]['slug']) {
  const body = articles[slug][uiLanguage.value].flatMap(section => section.paragraphs).join(' ')
  return Math.max(1, Math.ceil(uiLanguage.value === 'zh' ? body.length / 350 : body.split(/\s+/).length / 200))
}
</script>

<template>
  <main class="journal">
    <template v-if="!route.params.slug">
      <header class="journal-head">
        <h1>{{ t('学习手记', 'Study journal') }}</h1>
        <p>{{ t('读书、学英语和写代码时遇到的小问题', 'Notes on reading, learning English and writing code') }}</p>
      </header>
      <nav class="topic-links" :aria-label="t('文章分类', 'Blog topics')">
        <RouterLink to="/blog" :class="{ chosen: !route.query.topic && !route.query.year }">{{ t('全部', 'All') }}</RouterLink>
        <RouterLink v-for="(label, key) in topics" :key="key" :to="{path:'/blog', query:{topic:key}}"
          :class="{ chosen: route.query.topic === key }"><span aria-hidden="true"># </span>{{ label[uiLanguage] }}</RouterLink>
      </nav>
      <p v-if="route.query.year" class="archive">{{ t('年份', 'Year') }} · {{ route.query.year }}</p>
      <article v-for="post in visible" :key="post.slug" class="post-item">
        <h2><RouterLink :to="{ name:'blog-post', params:{slug:post.slug}, query:route.query }">{{ post.title[uiLanguage] }}</RouterLink></h2>
        <p>{{ post.intro[uiLanguage] }}</p>
        <div class="metadata">
          {{ minutes(post.slug) }} {{ t('分钟阅读', 'min read') }}　·　<time :datetime="post.date">{{ date(post.date) }}</time>
          <div><RouterLink :to="{path:'/blog', query:{year:post.date.slice(0,4)}}">{{ post.date.slice(0,4) }}</RouterLink>　·　
            <RouterLink :to="{path:'/blog', query:{topic:post.topic}}"># {{ topics[post.topic][uiLanguage] }}</RouterLink>
          </div>
        </div>
      </article>
      <p v-if="!visible.length">{{ t('这里还没有文章。', 'No posts found.') }} <RouterLink to="/blog">{{ t('查看全部', 'View all') }}</RouterLink></p>
    </template>
    <article v-else-if="current" class="post-body">
      <header>
        <h1>{{ current.title[uiLanguage] }}</h1>
        <div class="metadata">
          <time :datetime="current.date">{{ date(current.date) }}</time>　·　{{ minutes(current.slug) }} {{ t('分钟阅读', 'min read') }}
          <div><RouterLink :to="{path:'/blog',query:{year:current.date.slice(0,4)}}">{{ current.date.slice(0,4) }}</RouterLink>　·　
            <RouterLink :to="{path:'/blog',query:{topic:current.topic}}"># {{ topics[current.topic][uiLanguage] }}</RouterLink>
          </div>
        </div>
      </header>
      <section v-for="section in articles[current.slug][uiLanguage]" :key="section.heading">
        <h2>{{ section.heading }}</h2>
        <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
      </section>
      <nav class="post-end">
        <RouterLink :to="{path:'/blog', query:route.query}">← {{ t('返回博客', 'Back to blog') }}</RouterLink>
        <RouterLink :to="current.to">{{ current.action[uiLanguage] }} →</RouterLink>
      </nav>
    </article>
    <section v-else>
      <h1>{{ t('找不到这篇文章', 'Post not found') }}</h1>
      <RouterLink to="/blog">← {{ t('返回博客', 'Back to blog') }}</RouterLink>
    </section>
  </main>
</template>

<style scoped>
.journal { width: min(926px, calc(100% - 30px)); margin: 48px auto 0; padding-bottom: 90px; overflow-wrap: anywhere; font: 300 16px/1.5 Roboto, "Segoe UI", "Microsoft YaHei", sans-serif; }
.journal :is(h1,h2) { color: var(--ink-strong); margin: 0 0 8px; font: 300 40px/1.2 Roboto, "Segoe UI", "Microsoft YaHei", sans-serif; letter-spacing: normal; }
.journal h2 { font-size: 28px; }
.journal p { margin: 0 0 16px; }
.journal a { color: var(--green); text-decoration: none; }
.journal a:hover { text-decoration: underline; }
.journal-head { padding: 32px 0 56px; text-align: center; }
.journal-head h1 { font-size: clamp(46px, 7vw, 80px); color: var(--green); }
.journal-head p { margin: 0; font-size: clamp(20px, 3vw, 32px); line-height: 1.2; }
.topic-links { padding: 32px 0; display: flex; justify-content: center; flex-wrap: wrap; gap: 8px 20px; border-block: 1px solid var(--line-soft); margin-bottom: 32px; }
.topic-links a + a::before { content: '·'; padding-right: 20px; color: var(--muted); }
.topic-links .chosen { color: var(--ink); font-weight: 400; }
.topic-links span { color: var(--muted); }
.post-item { padding-bottom: 32px; border-bottom: 1px solid var(--line-soft); margin-bottom: 32px; }
.post-item h2 a { color: inherit; }
.post-item h2 a:hover, .metadata a:hover { color: var(--green); }
.metadata, .metadata a { font-size: 14px; line-height: 1.7; color: var(--muted); }
.post-body header { margin-bottom: 32px; }
.post-body section + section, .post-end { border-top: 1px solid var(--line); margin-top: 22px; padding-top: 22px; }
.post-body h2 { font-size: 24px; margin-bottom: 16px; }
.post-end { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
@media(max-width: 600px) {
  .journal-head { padding: 0 0 32px; }
  .topic-links { gap: 8px 12px; padding: 22px 0; }
  .topic-links a + a::before { padding-right: 12px; }
  .post-body h1 { font-size: 32px; }
}
</style>
