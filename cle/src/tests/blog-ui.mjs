import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { setUiLanguage } from '../i18n'
import BlogView from '../views/BlogView.vue'
import { posts } from '../data/blog'

const router = createRouter({history:createMemoryHistory(),routes:[
  { path:'/blog', name:'blog', component:BlogView },
  { path:'/blog/:slug', name:'blog-post', component:BlogView },
  { path:'/:pathMatch(.*)*', component:{template:'<div />'} },
]})
const host = document.getElementById('fixture')
const app = createApp(BlogView).use(router)
let count = 0, requests = 0
const assert = (ok, label) => { if (!ok) throw Error(label); count++ }
window.fetch = async () => { requests++; throw Error('Blog must not read private notes') }
async function visit(path) { await router.push(path); await nextTick() }
try {
  await visit('/blog')
  app.mount(host)
  await nextTick()
  assert(host.querySelectorAll('.post-item').length === posts.length, 'All posts listed')
  assert(new Set(posts.map(p => p.slug)).size === posts.length, 'Unique public slugs')
  for (const post of posts) {
    await visit('/blog?topic=' + post.topic)
    assert(host.textContent.includes(post.title.zh), 'Topic contains matching article')
    const href = host.querySelector('.post-item h2 a').getAttribute('href')
    await visit(href)
    assert(host.querySelector('h1').textContent === post.title.zh && host.querySelectorAll('section p').length > 1, 'Complete article')
    assert(host.querySelector('.post-end a').getAttribute('href') === '/blog?topic=' + post.topic, 'Back link retains filter')
    await setUiLanguage('en', false)
    await nextTick()
    assert(host.querySelector('h1').textContent === post.title.en, 'Translated article')
    await setUiLanguage('zh', false)
    await visit('/blog?year=' + post.date.slice(0,4))
    assert(host.textContent.includes(post.title.zh), 'Year archive')
  }
  await visit('/blog?topic=missing')
  assert(!host.querySelector('.post-item') && host.querySelector('a[href="/blog"]'), 'Empty filter has a way out')
  await visit('/blog/missing')
  assert(!host.querySelector('.post-body') && host.querySelector('a[href="/blog"]'), 'Unknown article has a way out')
  assert(requests === 0, 'Blog never requested account data')
  document.documentElement.dataset.result = 'passed'
  document.getElementById('results').textContent = `PASS (${count} assertions)`
} finally {
  app.unmount()
  await setUiLanguage('zh', false)
}
