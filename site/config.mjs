// 站点配置：两套系列的元数据
// 入门系列（guide）：site/guide/*.md，每篇配 demos/NN-*.html
export const SITE = {
  title: "Vue 3 源码手记 · 从入门到源码",
  subtitle: "从零基础到手写源码，一条完整的 Vue 3 学习路径",
  repo: "pengqinping/vue3-source-blog",
  basePath: "/vue3-source-blog/",
};

export const GUIDE = [
  { num: "01", file: "01-vue-first-app.md",       title: "第一个 Vue 应用",        level: "基础", summary: "从 0 搭起第一个 Vue 3 应用，理解 createApp、模板与响应式的心智模型", demo: "demos/01-first-app.html", demoTitle: "计数器 + 插值实时预览" },
  { num: "02", file: "02-template-directives.md", title: "模板语法与指令",        level: "基础", summary: "插值、v-bind、v-if、v-for、v-on、v-model 一次讲透，指令是模板的动词", demo: "demos/02-directives.html", demoTitle: "指令互动实验室" },
  { num: "03", file: "03-reactive.md",            title: "响应式：ref 与 reactive",level: "基础", summary: "为什么 ref 要 .value？reactive 又是什么？用最直观的方式理解响应式", demo: "demos/03-reactive.html", demoTitle: "响应式数据实时观察器" },
  { num: "04", file: "04-computed-watch.md",      title: "计算属性与侦听器",      level: "基础", summary: "computed 缓存与惰性求值、watch 与 watchEffect 的时机差异", demo: "demos/04-computed-watch.html", demoTitle: "购物车：computed 与 watch 实战" },
  { num: "05", file: "05-components.md",          title: "组件、Props 与事件",    level: "基础", summary: "组件化思想、props 向下传、emits 向上报，搭建可复用 UI", demo: "demos/05-components.html", demoTitle: "父子组件通信演示" },
  { num: "06", file: "06-composition-api.md",     title: "组合式 API 深入",       level: "进阶", summary: "setup、生命周期、provide/inject，以及逻辑复用的 composable 写法", demo: "demos/06-composition.html", demoTitle: "组合式 API 生命周期实验室" },
  { num: "07", file: "07-slots.md",               title: "插槽与内容分发",        level: "进阶", summary: "默认插槽、具名插槽、作用域插槽，让组件真正灵活", demo: "demos/07-slots.html", demoTitle: "作用域插槽表格" },
  { num: "08", file: "08-vmodel-deep.md",         title: "v-model 进阶与表单",    level: "进阶", summary: "组件上的 v-model、多个 v-model、修饰符，表单不再混乱", demo: "demos/08-vmodel.html", demoTitle: "自定义 v-model 组件" },
  { num: "09", file: "09-teleport-transition.md", title: "Teleport 与过渡动画",   level: "进阶", summary: "把 DOM 传送到任意位置，用 Transition 做优雅的进入/离开动画", demo: "demos/09-teleport.html", demoTitle: "模态框 + 过渡动画" },
  { num: "10", file: "10-render-function.md",     title: "渲染函数与 h()",        level: "高级", summary: "当模板不够用时，用 h() 手写 render，理解虚拟 DOM 的本质", demo: "demos/10-render.html", demoTitle: "h() 构建动态标题" },
  { num: "11", file: "11-custom-directive-plugin.md", title: "自定义指令与插件", level: "高级", summary: "封装 v-focus、v-copy 等自定义指令，用插件组织你的库", demo: "demos/11-directive.html", demoTitle: "自定义指令实操" },
  { num: "12", file: "12-from-usage-to-source.md", title: "从使用走向源码",       level: "高级", summary: "把前 11 篇的疑问串成一张地图，衔接「源码手记」12 篇系列", demo: "demos/12-bridge.html", demoTitle: "响应式 → 渲染全流程串联" },
];

export const SOURCE = [
  { num: "00", file: "00-vue3-架构全景.md",      title: "一张地图看懂全貌",        demo: "" },
  { num: "01", file: "01-reactive-proxy.md",     title: "Proxy 响应式的地基",      demo: "01-mini-reactive.mjs" },
  { num: "02", file: "02-effect-deps.md",        title: "effect 与依赖收集的心脏", demo: "02-mini-effect.mjs" },
  { num: "03", file: "03-ref-computed.md",       title: "ref/computed 缓存真相",   demo: "03-mini-ref-computed.mjs" },
  { num: "04", file: "04-watch-scheduler.md",    title: "watch 与调度器",          demo: "04-mini-watch.mjs" },
  { num: "05", file: "05-compiler-pipeline.md",  title: "编译器三步走",            demo: "05-mini-compiler.mjs" },
  { num: "06", file: "06-compile-optimize.md",   title: "patchFlag 与 Block",      demo: "06-mini-renderer.mjs" },
  { num: "07", file: "07-renderer-patch.md",     title: "渲染器 patch 全流程",     demo: "06-mini-renderer.mjs" },
  { num: "08", file: "08-diff-lis.md",           title: "diff 算法与 LIS",         demo: "07-mini-diff.mjs" },
  { num: "09", file: "09-component-lifecycle.md",title: "setup 与生命周期真相",    demo: "08-mini-lifecycle.mjs" },
  { num: "10", file: "10-built-in-components.md",title: "KeepAlive LRU 缓存",      demo: "09-mini-keepalive.mjs" },
  { num: "11", file: "11-performance-summary.md",title: "性能优化与面试考点",      demo: "" },
];
