---
title: "入门 10 · 渲染函数与 h()"
cardTitle: "渲染函数与 h()"
slug: "10-render-function"
order: 10
num: "10"
level: "高级"
summary: "当模板不够用时，用 h() 手写 render，理解虚拟 DOM 的本质"
demo: "demos/10-render.html"
demoTitle: "h() 构建动态标题"
digest: 模板不总是够用。用 h() 手写 render 函数，理解虚拟 DOM 的本质，掌握模板无法表达的动态场景。
---

## 模板的边界

模板很好用，但有它表达不了的场景：

- 根据数据动态生成完全不同的标签（`<h1>` 还是 `<p>` 由数据决定）；
- 需要极强的灵活性，比如写一个通用组件库；
- 需要在 JS 里完整地构造 UI 结构。

这时就要用**渲染函数**——直接用 JavaScript 描述界面。

## h() 是什么

`h()` 是 `createElementVNode` 的简写，意思是"创建一个虚拟节点（vnode）"。

```js
import { h } from 'vue'

h('div', '你好')   // <div>你好</div>
```

三个参数：

```js
h(
  'div',              // 1. 标签名（或组件）
  { class: 'box' },   // 2. props（属性、事件、指令）
  '内容'               // 3. 子节点
)
```

等价于模板：

```html
<div class="box">内容</div>
```

## 从模板翻译到 h()

学会"翻译"，就能理解模板最终变成什么：

```html
<!-- 模板 -->
<div class="container" id="app">
  <h1>{{ title }}</h1>
  <button @click="increment">点击 {{ count }}</button>
</div>
```

```js
// 对应的渲染函数
h('div', { class: 'container', id: 'app' }, [
  h('h1', null, title),
  h('button', { onClick: increment }, `点击 ${count}`)
])
```

规律：

- 标签 → `h('标签名', ...)`
- 属性 → 第二个参数的对象（`class`、`id`、`onClick` 等）
- 子节点 → 第三个参数（字符串或数组）
- 事件 `@click` → `onClick` 属性（驼峰，首字母大写）

## 在组件里用 render

组件可以不写 `template`，改用一个 `render` 函数：

```js
const Hello = {
  setup() {
    const name = ref('Vue')
    return { name }
  },
  render() {
    // 注意：这里访问 setup 返回的数据要通过 this
    return h('h1', `你好，${this.name}`)
  }
}
```

更常见的写法是在 `setup` 里直接返回渲染函数：

```js
const Hello = {
  setup() {
    const name = ref('Vue')
    return () => h('h1', `你好，${name.value}`)   // 返回函数
  }
}
```

这里有个重要区别：

- `setup` 返回**对象** → 对象里的数据给模板用；
- `setup` 返回**函数** → 这个函数被当作渲染函数。

第二种写法里，闭包直接捕获了 `name`，不需要 `this`，而且响应式数据变化时渲染函数会自动重新执行。

## 动态标签：模板做不到的事

这是渲染函数最有代表性的场景——标签名由数据决定：

```js
const DynamicHeading = {
  props: ['level'],   // 1, 2, 3...
  setup(props, { slots }) {
    return () => h(
      `h${props.level}`,   // 标签名由 props 决定！
      null,
      slots.default?.()
    )
  }
}
```

使用：

```html
<DynamicHeading :level="1">标题</DynamicHeading>  <!-- <h1> -->
<DynamicHeading :level="3">标题</DynamicHeading>  <!-- <h3> -->
```

用模板写这个就很别扭（要一堆 v-if），渲染函数一行搞定。

## h() 的参数细节

### props 的写法

```js
h('div', {
  class: ['a', { active: isActive }],   // class 支持数组+对象
  style: { color: 'red', fontSize: '16px' },
  id: 'my-id',
  title: '提示',
  onClick: handleClick,
  onMouseenter: handleEnter,           // 事件：on + 大写首字母
  'data-index': 1,
  innerHTML: '<b>原始 HTML</b>'         // 谨慎使用
})
```

### 子节点

```js
// 文本
h('p', '纯文本')

// 多个子节点（数组）
h('div', [
  h('p', '第一段'),
  h('p', '第二段'),
  '直接的文本'
])

// 具名插槽
h('div', null, {
  default: () => h('p', '默认'),
  header: () => h('h2', '头部')
})
```

### 渲染组件

`h()` 第一个参数也可以是组件对象：

```js
h(MyButton, { color: 'red' }, '点我')
```

等价于 `<MyButton color="red">点我</MyButton>`。

## v-if / v-for 的渲染函数写法

```js
// v-if → JS 条件
h('div', null, isShow.value ? h('p', '显示') : null)

// v-for → JS map
h('ul', null,
  items.value.map(item => h('li', { key: item.id }, item.text))
)
```

看出来了吗？**模板的指令在渲染函数里就是普通 JavaScript**——条件用三元/if，循环用 map。这就是为什么渲染函数更灵活。

## 虚拟 DOM：h() 返回的是什么

`h()` 返回的不是真实 DOM，而是一个**描述 DOM 的普通 JS 对象**——这就是虚拟节点（vnode）：

```js
h('div', { id: 'app' }, '你好')
// 大致长这样（简化）：
{
  type: 'div',
  props: { id: 'app' },
  children: '你好',
  el: null   // 挂载后指向真实 DOM
}
```

为什么要有这层抽象？

1. **跨平台**：同一份 vnode 可以渲染成浏览器 DOM、Canvas、小程序等；
2. **高效更新**：对比新旧 vnode 树（diff），只更新变化的部分，不重建整个 DOM；
3. **可编程**：UI 变成普通数据，可以存储、传递、动态生成。

Vue 的执行流程：

```
模板 → 编译 → 渲染函数 → vnode 树 → patch → 真实 DOM
```

`h()` 就是手动写"渲染函数 → vnode 树"这一步。

## JSX：更好用的语法糖

写 `h('div', {...}, [...])` 嵌套多了很难读，JSX 是更直观的写法：

```jsx
// 需要 @vitejs/plugin-vue-jsx
const App = () => (
  <div class="container">
    <h1>{title.value}</h1>
    <button onClick={increment}>点击 {count.value}</button>
  </div>
)
```

编译后就是 `h()` 调用。Vue 3 的 JSX 插件支持 `v-model`、`v-if` 等指令的 JSX 写法。但**JSX 需要构建工具**，本站为免构建的直接运行，全部用 `h()`。

## 什么时候用渲染函数

| 场景 | 推荐 |
|---|---|
| 常规 UI | 模板（更直观） |
| 动态标签名 | 渲染函数 |
| 高度通用的组件库 | 渲染函数 / JSX |
| 需要 JS 的完整表达力 | 渲染函数 |

**原则**：优先模板，模板不够用时才上渲染函数。

## 小结

- `h(标签, props, children)` 创建虚拟节点；
- 模板最终编译成渲染函数，`h()` 是手动写法；
- 事件用 `onClick`（驼峰），子节点用数组；
- `setup` 返回函数时，该函数是渲染函数；
- vnode 是描述 DOM 的普通对象，支撑 diff 和跨平台；
- 常规 UI 用模板，动态场景用渲染函数。

右边的 Demo 用 `h()` 动态构建标题——选不同的标签和级别，看 DOM 实时变化。

> **衔接源码系列**：`h()` 的源码实现、vnode 的结构、patch 如何把 vnode 变成 DOM，见源码手记 06《patchFlag 与 Block》和 07《渲染器 patch 全流程》。
