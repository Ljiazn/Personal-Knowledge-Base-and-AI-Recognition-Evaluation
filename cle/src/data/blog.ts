// Only deliberately published, bilingual articles belong here. No private note data.
export const topics = {
  notes: { zh: '笔记', en: 'Notes' },
  words: { zh: '英语', en: 'English' },
  code: { zh: '编程', en: 'Programming' },
}

export const posts = [
  {
    slug: 'one-question', date: '2026-12-17', topic: 'notes',
    title: { zh: '读完一页，留一个明天能回答的问题', en: 'One question to leave for tomorrow' },
    intro: { zh: '摘抄很容易。合上书，能把刚读到的内容讲出来吗？', en: 'Try explaining a passage with the book closed.' },
    to: '/app/notes/new', action: { zh: '写一篇笔记', en: 'Write a note' },
  },
  {
    slug: 'work-in-context', date: '2026-12-17', topic: 'words',
    title: { zh: '记住 work 之后，介词怎么选？', en: 'Which preposition goes with work?' },
    intro: { zh: '同样在咖啡馆工作，work at 和 work on 讲的是两件事。', en: 'A café, a photo and the difference between work at and work on.' },
    to: '/app/vocabulary', action: { zh: '打开词书', en: 'Open vocabulary' },
  },
  {
    slug: 'count-the-pairs', date: '2026-12-17', topic: 'code',
    title: { zh: '两层循环，为什么只比较了 28 次？', en: 'Two loops, just 28 comparisons' },
    intro: { zh: '把八个数两两配对，区分比较次数、循环次数和回放步数。', en: 'Count pairs to see why a trace has more steps than comparisons.' },
    to: '/app/code-lab', action: { zh: '打开代码可视化', en: 'Open the code lab' },
  },
] as const
