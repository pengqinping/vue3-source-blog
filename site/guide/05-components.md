---
title: "入门 05 · 组件、Props 与事件"
cardTitle: "组件、Props 与事件"
slug: "05-components"
order: 5
num: "05"
level: "基础"
summary: "组件化思想、props 向下传、emits 向上报，搭建可复用 UI"
demo: "demos/05-components.html"
demoTitle: "父子组件通信演示"
digest: 组件是 Vue 的积木。搞懂 props 向下传、emits 向上报的通信模型，你就能把界面拆成可复用的零件。
---

## 为什么要组件化

一个页面所有代码写在一起会变成"意大利面"——难读、难改、难复用。组件化就是把这个大页面拆成一块块积木：

```
页面
├── 顶部导航 (NavBar)
├── 文章列表 (ArticleList)
│   └── 文章卡片 (ArticleCard) × N
└── 底部 (Footer)
```

每块积木有自己的数据、模板、逻辑。改一块不影响其他块，还能在不同地方重复使用。

## 定义并使用组件

用组合式 API 定义一个组件，就是一个普通的 `.js` 对象：

```js
const MyButton = {
  setup() {
    const label = '点我'
    return { label }
  },
  template: `<button>{{ label }}</button>`
}
```

在父组件里用两步：

```js
const App = {
  components: { MyButton },   // 第 1 步：注册
  template: `<MyButton />`     // 第 2 步：使用
}
```

> 实际项目里多用单文件组件（`.vue`），这里用对象形式是为了让你专注概念，不引入构建工具。

## props：父传子的通道

组件不能随便访问父组件的数据——数据是"隔离"的。父组件要传数据给子组件，用 `props`：

```js
// 子组件
const ArticleCard = {
  props: ['title', 'author'],   // 声明接收哪些 props
  template: `
    <div class="card">
      <h3>{{ title }}</h3>
      <p>作者：{{ author }}</p>
    </div>
  `
}
```

父组件传入：

```html
<ArticleCard title="Vue 入门" author="张三" />
```

动态绑定（传响应式数据）用 `:`：

```html
<ArticleCard :title="article.title" :author="article.author" />
```

**props 是只读的**——子组件不能直接改 prop：

```js
// ❌ 错误：子组件改 prop
props.title = '新标题'   // Vue 会警告
```

为什么？因为数据是父组件所有的，子组件改了，父组件不知道，数据流就乱了。这就是"单向数据流"原则。

子组件想改怎么办？**通知父组件去改**——这就是下面的 emits。

## props 校验

生产代码中，props 应该声明类型和默认值：

```js
const ArticleCard = {
  props: {
    title: { type: String, required: true },
    author: { type: String, default: '匿名' },
    likes: { type: Number, default: 0 },
    tags: { type: Array, default: () => [] }   // 数组/对象默认值要用函数
  },
  template: `...`
}
```

类型不对时 Vue 会在控制台警告，帮你提前发现问题。

> **为什么数组/对象的默认值要用函数？** 如果直接写 `default: []`，所有组件实例会共享同一个数组，一个改了全改。用函数返回才能保证每个实例独立。这是个经典坑。

## emits：子传父的通知

子组件想通知父组件"发生了什么"，用 `emits`：

```js
// 子组件：声明并触发事件
const CounterButton = {
  emits: ['increment'],   // 声明会触发哪些事件
  setup(props, { emit }) {   // 从 setup 第二个参数拿到 emit
    const handleClick = () => emit('increment', 1)   // 触发，可带参数
    return { handleClick }
  },
  template: `<button @click="handleClick">+1</button>`
}
```

父组件监听：

```html
<CounterButton @increment="count += $event" />
```

`$event` 就是子组件 `emit` 时带的参数（这里是 `1`）。

完整的数据流：

```
父组件 count ──props──> 子组件显示
父组件 count <──emit── 子组件通知"加 1"
```

数据始终由父组件持有和修改，子组件只负责显示和上报。**这就是 Vue 组件通信的核心模型**。

## setup 的第二个参数

前面 `setup(props, { emit })` 里的第二个参数叫 `context`，除了 `emit` 还有：

```js
setup(props, context) {
  context.emit       // 触发事件
  context.attrs      // 未在 props 中声明的属性
  context.slots      // 插槽（第 07 篇讲）
  context.expose     // 暴露方法给父组件
}
```

props 是第一个参数，因为最常用。

## 组件通信全景

到这里你已经知道两种通信方式：

| 方向 | 方式 | 场景 |
|---|---|---|
| 父 → 子 | props | 传数据 |
| 子 → 父 | emits | 通知事件 |
| 跨层级 | provide/inject（第 06 篇） | 祖先传给遥远后代 |
| 任意组件 | 状态管理库（Pinia） | 全局共享状态 |

**90% 的场景，props + emits 就够了**。别一上来就引入复杂方案。

## 完整实战：TODO 列表

把组件化落地成一个 TODO 应用：

```js
// 子组件：单个 TODO 项
const TodoItem = {
  props: {
    todo: { type: Object, required: true }
  },
  emits: ['remove', 'toggle'],
  setup(props, { emit }) {
    return {
      remove: () => emit('remove', props.todo.id),
      toggle: () => emit('toggle', props.todo.id)
    }
  },
  template: `
    <li>
      <input type="checkbox" :checked="todo.done" @change="toggle">
      <span :class="{ done: todo.done }">{{ todo.text }}</span>
      <button @click="remove">删除</button>
    </li>
  `
}

// 父组件：管理数据和业务逻辑
const App = {
  components: { TodoItem },
  setup() {
    const todos = ref([
      { id: 1, text: '学 Vue', done: true },
      { id: 2, text: '写 demo', done: false }
    ])
    const remove = (id) => todos.value = todos.value.filter(t => t.id !== id)
    const toggle = (id) => {
      const t = todos.value.find(t => t.id === id)
      if (t) t.done = !t.done
    }
    return { todos, remove, toggle }
  },
  template: `
    <ul>
      <TodoItem v-for="t in todos" :key="t.id" :todo="t"
                @remove="remove" @toggle="toggle" />
    </ul>
  `
}
```

父组件持有 `todos` 并定义所有修改逻辑，子组件只负责渲染一项和上报事件。职责清晰，易于维护。

右边的 Demo 就是这个 TODO 列表的交互版。

## 小结

- **组件 = 数据 + 模板 + 逻辑的封装**；
- **props 向下传数据，只读**；
- **emits 向上报事件，可带参数**；
- **数据归父组件所有，子组件只显示和通知**——单向数据流；
- props 要声明类型和默认值，对象/数组默认值用函数。

> **衔接源码系列**：组件的 props 初始化、emits 触发、setup 执行顺序，都在源码手记 09《setup 与生命周期真相》里逐行拆解。
