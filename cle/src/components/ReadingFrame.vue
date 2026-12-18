<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { uiLanguage, uiText } from '@/i18n'
import releases from '@/data/releases.json'

const route = useRoute()
const progress = ref<HTMLElement>()
const showTop = ref(false)
const topLabel = computed(() => uiLanguage.value === 'en' ? 'Back to top' : '返回顶部')
let observer: ResizeObserver | undefined
let frame = 0
function measure() {
  frame = 0
  const page = document.scrollingElement
  if (!page || !progress.value) return
  const span = page.scrollHeight - page.clientHeight
  const fraction = span > 0 ? Math.min(1, Math.max(0, page.scrollTop / span)) : 0
  progress.value.style.transform = 'scaleX(' + fraction + ')'
  showTop.value = page.scrollTop > 150
}
function schedule() {
  if (!frame) frame = window.requestAnimationFrame(measure)
}
function observePage() {
  observer?.disconnect()
  const header = document.querySelector<HTMLElement>('.masthead, .workspace-header')
  const resize = () => {
    if (progress.value) progress.value.style.top = (header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0) + 'px'
    schedule()
  }
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(resize)
    observer.observe(document.body)
    if (header) observer.observe(header)
  }
  resize()
}
function backToTop() {
  document.querySelector<HTMLElement>('.masthead a, .workspace-brand')?.focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: document.documentElement.dataset.motion === 'on' ? 'smooth' : 'instant' })
}
watch(() => route.path, observePage, { flush: 'post' })
onMounted(() => {
  observePage()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  window.cancelAnimationFrame(frame)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
})
</script>

<template>
  <div ref="progress" class="reading-progress" aria-hidden="true" />
  <button v-if="showTop" class="reading-top" type="button" :aria-label="topLabel" :title="topLabel" @click="backToTop">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="m4 10 4-4 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    </svg>
  </button>
  <footer class="reading-footer">
    <RouterLink to="/">{{ uiText('个人知识库') }}</RouterLink>
    <span aria-hidden="true">·</span>
    <RouterLink to="/blog">{{ uiLanguage === 'en' ? 'Blog' : '博客' }}</RouterLink>
    <span aria-hidden="true">·</span>
    <RouterLink to="/updates">{{ uiText('版本与更新') }} v{{ releases.current }}</RouterLink>
  </footer>
</template>

<style scoped>
.reading-progress { position: fixed; z-index: 41; left: 0; right: 0; height: 1.5px; background: var(--green); transform: scaleX(0); transform-origin: left; pointer-events: none; }
.reading-top { position: fixed; z-index: 15; right: 30px; bottom: 50px; display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: #999; box-shadow: 0 2px 6px #0003; color: white; cursor: pointer; }
.reading-top:hover, .reading-top:focus-visible { background: #555; }
.reading-footer { position: fixed; z-index: 14; inset: auto 0 0; min-height: 35px; display: flex; align-items: center; justify-content: center; gap: 9px; background: #1c1c1d; font: 300 12px/1.5 Roboto, "Segoe UI", "Microsoft YaHei", sans-serif; color: #eee; }
.reading-footer a { color: inherit; text-decoration: none; }
.reading-footer a:hover { text-decoration: underline; }
@media (max-width: 900px), (max-height: 500px) {
  .reading-footer { position: static; flex-wrap: wrap; }
  .reading-top { right: 12px; bottom: 40px; }
}
@media print { .reading-progress, .reading-top, .reading-footer { display: none; } }
</style>
