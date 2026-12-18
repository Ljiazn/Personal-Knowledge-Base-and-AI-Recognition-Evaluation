<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import PublicHeader from '@/components/PublicHeader.vue'
import ReadingFrame from '@/components/ReadingFrame.vue'
import ToastStack from '@/components/ToastStack.vue'
import AppUpdateNotice from '@/components/AppUpdateNotice.vue'
import { useMotionPreferences } from '@/lib/motion'
import { useSurfaceRipples } from '@/lib/useSurfaceRipples'
import { useSurfaceInteraction } from '@/lib/useSurfaceInteraction'
useMotionPreferences()
useSurfaceRipples()
useSurfaceInteraction()
const route = useRoute()
</script>

<template>
  <PublicHeader v-if="route.path !== '/' && !route.path.startsWith('/app/')" />
  <RouterView />
  <ReadingFrame />
  <ToastStack />
  <AppUpdateNotice />
</template>

<style>
html[lang=en-US] .workspace-header{flex-wrap:wrap;row-gap:10px}
html[lang=en-US] .workspace-quick{flex-wrap:wrap}
html[lang=en-US] .workspace-brand small{letter-spacing:.08em}
html[lang=en-US] .directory-item a{white-space:normal}
html[lang=en-US] .page-header h1{overflow-wrap:break-word}
</style>

