---
title: "入门 01 · 第一个 Vue 应用"
cardTitle: "第一个 Vue 应用"
slug: "01-vue-first-app"
order: 1
num: "01"
level: "基础"
summary: "从 0 搭起第一个 Vue 3 应用，理解 createApp、模板与响应式的心智模型"
demo: "demos/01-first-app.html"
demoTitle: "计数器 + 插值实时预览"
digest: 从一行 HTML 开始，理解 Vue 3 最核心的三个动作：创建应用、声明数据、描述界面。建立"数据驱动视图"的心智模型。
---

## Vue 是什么：一句话说清

Vue 是一个**用数据描述界面**的框架。你不用手动操作 DOM——只要告诉它"界面长什么样、数据是什么"，数据变了，界面自己更新。

传统的写法是你亲自指挥 DOM：

```js
// 命令式：每一步都要你亲自下指令
const btn = document.querySelector('#btn')
const count = document.querySelector('#count')
let n = 0
btn.addEventListener('click', () => {
  n++
  count.textContent = `你点了 ${n} 次`   // 数据变了，你得手动改界面
})
```

Vue 的写法是声明式：你只描述"结果"，过程交给框架。

```js
// 声明式：描述"界面 = 数据的函数"
createApp({
  setup() {
    const n = ref(0)
    return { n }
  },
  template: `<button @click="n++">你点了 {{ n }} 次</button>`
}).mount('#app')
```

两者的本质区别：**前者你在操作 DOM，后者你在描述状态**。这正是 Vue 全部魔法的起点。

## 三步搭起第一个应用

一个 Vue 应用永远是这三步：

```html
<div id="app"></div>
<script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"></script>
<script>
  const { createApp } = Vue

  createApp({
    setup() {
      // 第 1 步：声明数据
      const message = Vue.ref('你好，Vue 3！')
      return { message }   // 第 2 步：交给模板
    },
    template: `<h1>{{ message }}</h1>`   // 第 3 步：描述界面
  }).mount('#app')
</script>
```

- **createApp**：创建一个应用实例，它是整个应用的起点；
- **setup**：所有数据的"出生地"，这里定义的数据要 `return` 出去模板才能用；
- **template**：一段 HTML 字符串，用 `{{ }}` 把数据插值进去；
- **mount('#app')**：把应用挂载到页面上那个 `<div id="app">` 里。

> 关键心智模型：`{{ message }}` 不是一次性的字符串替换，而是一条**活的绑定**——`message` 一变，用到它的地方自动更新。

## ref：让数据"活"起来

你可能会问：为什么数据要用 `ref()` 包一层，直接写 `const message = '你好'` 不行吗？

不行。普通变量被改了，Vue 根本不知道。而 `ref` 会给数据装一个"监听器"：读它时被记录，改它时通知界面更新。

```js
const message = Vue.ref('你好')
message.value = '你好，世界'   // ← JS 里改要带 .value
```

注意 `.value`——在 JavaScript 里读写 ref 必须带 `.value`，但在 `template` 里不用（Vue 会自动解包）：

```js
template: `
  <p>{{ message }}</p>          <!-- 模板里直接用，不写 .value -->
  <button @click="message = '点了'">改</button>
`
```

**为什么模板和 JS 不一样？** 因为模板会被编译，编译器帮你做了"解包"这一步。这个"编译时的自动解包"，正是后面源码系列要拆解的重点之一。

## 事件处理：@click 到底是谁

模板里的 `@click` 是 `v-on:click` 的简写，意思是"当这个元素被点击时，执行右边的表达式"。

```js
template: `
  <button @click="count++">+1</button>
  <button @click="reset">重置</button>
`
```

```js
setup() {
  const count = ref(0)
  const reset = () => { count.value = 0 }
  return { count, reset }
}
```

- `@click="count++"`：直接写表达式，Vue 会在点击时执行它；
- `@click="reset"`：写方法名，点击时调用这个方法。

两种方式等价，简单逻辑用表达式，复杂逻辑抽成方法。

## 完整示例：一个计数器

把上面的知识点合起来，就是一个完整可运行的计数器：

```js
const { createApp, ref } = Vue

createApp({
  setup() {
    const count = ref(0)
    const increment = () => count.value++
    const decrement = () => count.value--
    const reset = () => count.value = 0
    return { count, increment, decrement, reset }
  },
  template: `
    <div>
      <h2>当前计数：{{ count }}</h2>
      <button @click="decrement">-</button>
      <button @click="increment">+</button>
      <button @click="reset">重置</button>
    </div>
  `
}).mount('#app')
```

右边的交互 Demo 就是这个计数器——试着点几下，观察 `count` 变化时界面如何自动更新。

## 小结

| 概念 | 作用 | 记忆点 |
|---|---|---|
| `createApp` | 创建应用实例 | 一切的开始 |
| `setup` | 定义数据的地方 | 数据要 return 出去 |
| `template` | 描述界面 | `{{ }}` 插值 |
| `ref` | 让数据可响应 | JS 里带 `.value` |
| `@click` | 绑定事件 | `v-on` 的简写 |
| `mount` | 挂载到页面 | 指定 `#app` |

你已经掌握了 Vue 最核心的心智模型：**数据驱动视图**。接下来的篇章，我们会一件件添上指令、组件、组合式 API，直到你能读懂 Vue 自己的源码。

> **衔接源码系列**：本篇的 `ref` 为什么能"自动更新"？答案在源码手记 03《ref/computed 缓存真相》——里面逐行拆解了 `RefImpl` 的 get/set 拦截。
