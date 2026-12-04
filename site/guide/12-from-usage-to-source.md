---
title: "入门 12 · 从使用走向源码"
cardTitle: "从使用走向源码"
slug: "12-from-usage-to-source"
order: 12
num: "12"
level: "高级"
summary: "把前 11 篇的疑问串成一张地图，衔接「源码手记」12 篇系列"
demo: "demos/12-bridge.html"
demoTitle: "响应式 → 渲染全流程串联"
digest: 把前 11 篇的疑问串成一张地图，自然过渡到「源码手记」12 篇系列。学完这篇，你就具备了读 Vue 源码的全部前置知识。
---

## 你已经在"无意识地使用源码"

回想前 11 篇，你写过这样的代码：

```js
const count = ref(0)
const doubled = computed(() => count.value * 2)
watch(count, (n) => save(n))
```

你用了 `ref`、`computed`、`watch`。但你有没有想过：

- `count.value = 1` 时，**到底是谁被通知了**？
- `computed` 凭什么知道依赖变了、要不要重算？
- `watch` 的回调为什么在 DOM 更新"之前"执行？
- 模板里的 `{{ count }}` 为什么不用写 `.value`？

这些问题，在用法的层面**无法回答**——它们藏在 Vue 的源码里。这篇就是帮你把"用法疑问"翻译成"源码问题"，然后走进源码系列。

## 一张地图：从你的代码到 Vue 内核

```
你写的模板 / 渲染函数
        │
        ▼
  ┌─────────────┐   编译   ┌──────────────┐
  │   template   │ ───────> │  render 函数  │
  └─────────────┘           └──────────────┘
                                   │ 执行
                                   ▼
                            ┌──────────────┐
                            │   vnode 树    │
                            └──────────────┘
                                   │ patch
                                   ▼
                            ┌──────────────┐
                            │   真实 DOM    │
                            └──────────────┘
                                   ▲
                                   │ 数据变了，重新执行 render
  ┌──────────────────────────────────────┐
  │           响应式系统                  │
  │  ref / reactive → track → trigger     │
  └──────────────────────────────────────┘
```

三个模块各司其职：

- **编译器**（compiler）：模板 → render 函数；
- **运行时**（runtime）：render → vnode → DOM，以及组件生命周期；
- **响应式**（reactivity）：数据变化 → 通知 render 重新执行。

源码系列就是沿这三条线逐篇拆解。

## 把 12 个疑问映射到 12 篇源码

| 你有过的疑问 | 答案在哪篇 |
|---|---|
| 为什么 ref 要 `.value`？ | 03《ref/computed 缓存真相》 |
| Proxy 是怎么拦截读写的？ | 01《Proxy 响应式的地基》 |
| 依赖是怎么收集和触发的？ | 02《effect 与依赖收集的心脏》 |
| computed 为什么能缓存？ | 03《ref/computed 缓存真相》 |
| watch 为什么在更新前执行？ | 04《watch 与调度器》 |
| 模板怎么变成 JS 的？ | 05《编译器三步走》 |
| patchFlag 是什么优化？ | 06《patchFlag 与 Block》 |
| vnode 怎么变成真实 DOM？ | 07《渲染器 patch 全流程》 |
| diff 为什么用最长递增子序列？ | 08《diff 算法与 LIS》 |
| setup 什么时候执行？ | 09《setup 与生命周期真相》 |
| KeepAlive 怎么缓存组件？ | 10《KeepAlive LRU 缓存》 |
| 有哪些性能优化技巧？ | 11《性能优化与面试考点》 |

（00《一张地图看懂全貌》是总览，建议第一站就读它。）

## 读源码前的三个准备

### 1. 锁定版本

本系列锁定 **Vue v3.5.46**（2026-11-20 发布的最新稳定版）。源码仓库会变，锁定版本才能保证文章里的行号和内容对得上。

### 2. 认识 monorepo 结构

Vue 源码在 `packages/` 下按功能分包：

```
packages/
├── reactivity/      # 响应式：ref、reactive、effect、computed
├── compiler-core/   # 编译器核心：parse、transform、codegen
├── compiler-dom/    # 浏览器特定的编译
├── runtime-core/    # 运行时核心：vnode、patch、组件
├── runtime-dom/     # 浏览器 DOM 操作
├── vue/             # 完整构建入口
└── shared/          # 工具函数
```

本项目在 `source-ref/` 备份了这些关键文件，并附带 MIT 许可和溯源说明。

### 3. 会跑 mini 实现

源码系列每篇都配一个"手写 mini 实现"——用不到 100 行复现核心机制。这些代码在 `demos/` 目录，`node` 直接能跑：

```bash
node demos/01-mini-reactive.mjs     # Proxy 拦截 + track/trigger
node demos/03-mini-ref-computed.mjs # ref 拦截点 + computed 脏标记
node demos/07-mini-diff.mjs         # diff 五步走 + LIS
```

**先跑 mini，再读源码**——mini 实现去掉了边界情况和优化细节，保留了核心骨架，是理解真实源码的最佳跳板。

## 从入门到源码：一个具体例子

把整个链条走一遍，你就明白"用法"和"源码"如何衔接。

### 用法层（你写的代码）

```html
<p>{{ count }}</p>
<button @click="count++">+1</button>
```

### 编译层（Vue 把模板变成）

```js
function render(ctx) {
  return h('p', null, ctx.count)
}
```

模板编译器还会在 `ctx.count` 上做文章——`proxyRefs` 帮你自动解包 ref，所以模板里不用 `.value`。

### 响应式层（你改数据时会发生什么）

```js
count.value++          // RefImpl 的 set 拦截
  → dep.trigger()      // 通知依赖
    → 执行 render      // 重新生成 vnode
```

### 渲染层（vnode 变 DOM）

```js
render() → 新 vnode
  → patch(旧 vnode, 新 vnode)
    → 发现只有文字变了
      → 只更新那一个 textNode
```

四层串起来，就是一个"点击按钮 → 界面更新"的完整旅程。源码系列的每一篇，都是把其中一层放大到逐行级别。

## 学习路径建议

```
入门系列（1-11 篇）
    ↓ 建立用法直觉
入门 12 篇（本篇）
    ↓ 形成疑问地图
源码 00 篇（总览）
    ↓ 全局视野
源码 01-04 篇（响应式）
    ↓ 理解数据如何驱动
源码 05-08 篇（编译 + 渲染）
    ↓ 理解界面如何产生
源码 09-11 篇（组件 + 优化）
    ↓ 理解复杂场景
回到实践：写自己的 mini Vue
```

**读完源码系列后，你应该能回答**：

- 一个组件从创建到挂载，Vue 内部做了什么？
- 数据变化时，Vue 如何做到"精准更新"而不是全量重渲染？
- 为什么 Vue 3 比 Vue 2 快？快在哪里？

## 结语

入门系列教你"怎么用 Vue"，源码系列回答"Vue 怎么做到"。

用法是术，源码是道。当你理解了 `ref.value` 背后那几十行代码，你写 Vue 时会多一层笃定——你知道框架在做什么，也知道边界在哪。这就是从"会用"到"精通"的分水岭。

右边的 Demo 把"响应式 → 编译 → 渲染"的完整流程可视化——每个环节都可交互，帮你把这张地图印在脑子里。

> **下一步**：点击顶部导航的「源码手记」，从 00《一张地图看懂全貌》开始，走进 Vue 3 的内核。
