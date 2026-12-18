<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { authStore } from '@/stores/auth'
import { uiLanguage } from '@/i18n'

const router = useRouter()
const target = window.history.state?.requestedPath
const destination = typeof target === 'string' && /^\/(app|account|shared)\//.test(target) && !target.includes('\\')
  ? target : '/app/home'
const attempted = ref(false)
const t = (zh: string, en: string) => uiLanguage.value === 'en' ? en : zh
async function retry() {
  if (authStore.state.loading) return
  attempted.value = false
  const user = await authStore.ensureUser()
  if (router.currentRoute.value.name !== 'session-retry') return
  if (user || !authStore.token) await router.replace(destination)
  else attempted.value = true
}
</script>
<template>
  <main class="recovery-page">
    <h1>{{ t('暂时无法确认登录状态', 'Could not verify your session') }}</h1>
    <p>{{ authStore.state.rateLimited
      ? t('请求过于频繁，请稍等一分钟再试。', 'Too many requests. Please wait a minute and try again.')
      : t('请确认网络和网站服务可用，再重试。', 'Check your connection and try again.') }}</p>
    <button type="button" :disabled="authStore.state.loading" class="button button--dark" @click="retry">
      {{ authStore.state.loading ? t('正在确认…', 'Checking…') : t('重试并返回原页面', 'Retry and continue') }}
    </button>
    <p v-if="attempted" role="alert">{{ t('仍无法连接，请稍后重试。', 'Still unavailable. Please try again later.') }}</p>
    <p><RouterLink to="/">{{ t('返回首页', 'Back home') }}</RouterLink></p>
  </main>
</template>
