import type { posts } from './blog'

type Section = { heading: string, paragraphs: string[] }
type Slug = typeof posts[number]['slug']
export const articles: Record<Slug, Record<'zh' | 'en', Section[]>> = {
  'one-question': {
    zh: [
      { heading: '先把书合上', paragraphs: [
        '假设你刚读到一句话，“有序数组可以用二分查找”。把这句话划下来，明天重新看到它，大概会觉得很熟悉。可要是同学问，为什么一定要有序，你会怎么回答？',
        '把这个问题写在笔记标题里。先留几行空白，试着凭记忆写一句答案。写不下去的时候，记下你卡住的地方。这个空白会告诉你，翻回书里要找什么。',
      ] },
      { heading: '给答案找个反例', paragraphs: [
        '在 1、3、5、7、9 里找 7。中间是 5，比 7 小，左边的数都比 5 小，所以可以连同 5 一起排除。下一次只用看 7 和 9。',
        '换一个顺序，试试 1、7、5、3、9。中间仍是 5。照刚才的办法排除左边，想找的 7 就丢了。',
        '现在可以把答案写短一些。只有知道中点两侧的大小关系，才能根据一次比较放心地排除半边。把两组数字放在答案下面，比多抄一段解释更方便复习。',
      ] },
      { heading: '给明天的自己留一道题', paragraphs: [
        '把原文页码或链接附在末尾。明天打开笔记时，先只看标题，在纸上画出两个数组。能解释第二次为什么会漏掉 7，再换成一组从大到小排列的数字。哪一步需要改变？',
        '如果还得翻书才能回答，就把那一步补进笔记。下一次复习从这一步开始。',
      ] },
    ],
    en: [
      { heading: 'Close the book', paragraphs: [
        'You have just read that binary search works on sorted arrays. What would you say if a classmate asked why the order matters?',
        'Put the question in the title of a note. Write down what you can recall. If you get stuck, leave a gap. That gap tells you what to look for when you reopen the book.',
      ] },
      { heading: 'Find a counterexample', paragraphs: [
        'Look for 7 in the list 1, 3, 5, 7, 9. The middle number is 5. Every number to its left is smaller, so you can discard that entire side along with the 5. That leaves 7 and 9.',
        'Now try 1, 7, 5, 3, 9. The middle number is still 5. Throw away the left side and you lose the very number you wanted.',
        'Write the two lists under your answer. The order tells you which half can safely be discarded after one comparison.',
      ] },
      { heading: 'Leave a question for tomorrow', paragraphs: [
        'Add the page number or a link. Tomorrow, read only the title and draw the two arrays from memory. Explain why the second search misses 7. What would change if the array were sorted in descending order?',
        'If you had to check the book, add the missing step and start there next time.',
      ] },
    ],
  },
  'work-in-context': {
    zh: [
      { heading: '一张靠窗的桌子', paragraphs: [
        '早上九点，你推开咖啡馆的门。收银台后面是你的朋友小林。靠窗坐着另一位朋友，她正用电脑修照片。两人都在工作。',
        '小林说，I work at this café. 这家店是他的工作地点。窗边的朋友说，I’m working on a photo. 她手头的任务是修一张照片。',
      ] },
      { heading: '听清对方问什么', paragraphs: [
        'Where do you work? 问地点，可以说 I work at a café. 如果问 Who do you work for? 对方想知道雇主，可以说 I work for a small studio.',
        'What are you working on? 问手头的事。试着把 a photo 换成 a report、a new song 或 my English。整句说出来，留意 on 后面接的内容。',
        '再加一个人。I’m working with Lin on a new menu. 和谁一起做，用 with。正在做菜单，用 on。',
      ] },
      { heading: '遮住英文试一次', paragraphs: [
        '想象你要给朋友发一条消息。“我在一家小工作室上班，今天和小林一起做新菜单。”先大声说一遍。',
        '一种说法是 I work for a small studio. Today I’m working with Lin on a new menu. 明天把菜单换成别的任务，再说一次。',
      ] },
    ],
    en: [
      { heading: 'A table by the window', paragraphs: [
        'At nine you walk into a café. Your friend Lin is behind the counter. Another friend is editing a photo by the window. Both are working.',
        'Lin says, “I work at this café.” He means the place. Your other friend says, “I’m working on a photo.” She means the task.',
      ] },
      { heading: 'Listen for the question', paragraphs: [
        'Where do you work? I work at a café. Who do you work for? I work for a small studio. The second question asks about the employer.',
        'What are you working on? Try replacing “a photo” with “a report”, “a new song” or “my English”. Say the whole sentence aloud.',
        'Now add another person. “I’m working with Lin on a new menu.” With introduces the person. On introduces the project.',
      ] },
      { heading: 'Look away and try it', paragraphs: [
        'Tell a friend who employs you, who is helping today and what you are making. Try it once before reading on.',
        '“I work for a small studio. Today I’m working with Lin on a new menu.” Try it again tomorrow with a different project.',
      ] },
    ],
  },
  'count-the-pairs': {
    zh: [
      { heading: '每一对只比一次', paragraphs: [
        '八个数排成一行。取第一个和后面七个逐个比较，再取第二个和它后面的六个比较。第二个和第一个已经比过，没必要再来一次。',
        '写成循环，外层 i 从 1 到 7，内层 j 从 i + 1 到 8。先别运行，想一想最后一轮的 i 和 j 是多少。',
      ] },
      { heading: '把每轮次数写下来', paragraphs: [
        '当 i = 1 时，j 依次取 2 到 8，共 7 次。当 i = 2 时，还剩 6 次。当 i = 7 时，只剩 j = 8 这一次。',
        '7 + 6 + 5 + 4 + 3 + 2 + 1 = 28。把同样的七项倒过来写在下面，每一列加起来都是 8。两行合起来有 7 × 8 次，所以一行就是 28 次。',
        '换成 n 个数，共有 n(n − 1) / 2 对。若每对做一次常数时间的比较，比较所需时间随规模按 Θ(n²) 增长。',
      ] },
      { heading: '回放里的数字为什么更大', paragraphs: [
        '内层循环跑了 28 轮，外层还跑了 7 轮。把两层的迭代次数加起来，就会看到 35。回放还可能记录初始化、条件判断和自增，因此步数会更多。',
        '最后检查一下比较对象。这里 j 一直大于 i，写成 if (i > j) 不会进分支。要比较数组中对应的值，就要用元素本身。对于从 0 开始的数组，记得同时调整下标。',
      ] },
    ],
    en: [
      { heading: 'Compare each pair once', paragraphs: [
        'Line up eight numbers. Compare the first with the seven that follow it. Compare the second with the remaining six. You have already compared the second with the first.',
        'Number the positions from 1 to 8. Let i run from 1 to 7 and j from i + 1 to 8. Which two positions form the final pair?',
      ] },
      { heading: 'Write down each round', paragraphs: [
        'For i = 1, j visits 2 through 8, giving seven comparisons. At i = 2 there are six left. At i = 7 the only remaining position is 8.',
        '7 + 6 + 5 + 4 + 3 + 2 + 1 = 28. Write a reversed copy underneath. Each column adds up to eight. Both rows together give 7 × 8, so one row gives 28.',
        'For n items there are n(n − 1) / 2 pairs. With one constant-time comparison for each pair, the comparisons take Θ(n²) time.',
      ] },
      { heading: 'Read the trace', paragraphs: [
        'The inner loop runs 28 times and the outer loop runs seven times. That makes 35 loop iterations. A trace can also record initialisation, tests and increments.',
        'Check what you compare. Here j is always greater than i, so if (i > j) never succeeds. To compare values use the array elements and adjust the indices if the array starts at zero.',
      ] },
    ],
  },
}
