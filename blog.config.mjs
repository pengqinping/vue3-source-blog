// 站点配置：本文件驱动整站构建，文章元数据全部来自各 md 的 frontmatter
export default {
  site: {
    title: "Vue 3 源码手记 · 从入门到源码",
    subtitle: "从零基础到手写源码，一条完整的 Vue 3 学习路径",
    description: "Vue 3 从入门到源码的 24 篇系列：12 篇入门教程配交互 Demo，12 篇源码解析配 mini 实现。",
    logo: "V3",
    lang: "zh-CN",
    footer: [
      "Vue 3 源码锁定 v3.5.46 · 源码摘录遵循 Vue MIT 许可",
      '<a href="https://github.com/pengqinping/vue3-source-blog" target="_blank" rel="noopener">GitHub 仓库</a> · 从入门到源码，一条完整学习路径',
    ],
  },

  // 首页 hero 下方的统计项（可含 HTML）
  stats: [
    "<strong>12</strong> 篇入门教程",
    "<strong>12</strong> 个交互 Demo",
    "<strong>12</strong> 篇源码解析",
  ],

  outDir: "docs",
  assetsDir: "site/assets",
  demosDir: "site/demos",

  // 文章里的图片路径重写到站点资源目录
  imageRewrite: [
    { from: "../diagrams/", to: "assets/diagrams/" },
    { from: "../covers/", to: "assets/covers/" },
  ],
  copyDirs: [
    { from: "diagrams", to: "assets/diagrams", ext: [".png", ".jpg", ".jpeg", ".svg", ".gif", ".webp"] },
    { from: "covers", to: "assets/covers", ext: [".png", ".jpg", ".jpeg", ".svg", ".gif", ".webp"] },
  ],

  collections: [
    {
      id: "guide",
      title: "入门到高级",
      navLabel: "入门教程",
      subtitle: "每篇配一个浏览器内可交互的 Demo，边学边练",
      intro: "从第一个 Vue 应用开始，一路走到手写渲染函数，最后衔接源码系列。每篇都配一个可交互 Demo。",
      dir: "site/guide",
      badge: { type: "level" },
      tocLevels: [2],
      cta: "从零开始学 Vue →",
      cardLabelDemo: "阅读 + 交互 Demo →",
      demoTip: "这是一个真实 Vue 3 驱动的交互页面，可以直接点击、输入观察效果。",
      nextLink: { collection: "source", label: "进入源码系列 →" },
    },
    {
      id: "source",
      title: "源码手记",
      navLabel: "源码手记",
      pageTitle: "Vue 3 源码手记",
      subtitle: "真实源码摘录 + 图示 + mini 实现，读懂 Vue 3 内核",
      intro: "锁定 Vue v3.5.46 源码，逐篇拆解响应式、编译器、运行时。建议在读完入门系列后再来。",
      dir: "articles",
      badge: { type: "fixed", text: "源码", style: "dark" },
      cardBadge: null, // 卡片上不显示徽章，与原站一致
      cardClass: "small",
      headClass: "source-head",
      tocLevels: [1, 2],
      cta: "直接读源码系列",
      cardLabelExtra: "含 mini 实现 →",
      cardLabel: "阅读 →",
      nextLink: { collection: "guide", label: "回到入门系列 →" },
    },
  ],
};
