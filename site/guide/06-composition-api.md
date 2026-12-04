---
title: "入门 06 · 组合式 API 深入"
cardTitle: "组合式 API 深入"
slug: "06-composition-api"
order: 6
num: "06"
level: "进阶"
summary: "setup、生命周期、provide/inject，以及逻辑复用的 composable 写法"
demo: "demos/06-composition.html"
demoTitle: "组合式 API 生命周期实验室"
digest: setup、生命周期钩子、provide/inject，以及把逻辑抽成 composable 实现复用。这是写中大型 Vue 应用的核心能力。
---

## 两种 API 风格

Vue 提供两种写组件的方式：

**选项式 API（Options API）**——按"选项"组织代码：

```js
export default {
  data() { return { count: 0 } },
  methods: { increment() { this.count++ } },
  computed: { doubled() { return this.count * 2 } }
}
```

**组合式 API（Composition API）**——按"逻辑"组织代码：

```js
setup() {
  const count = ref(0)
  const doubled = computed(() => count.value * 2)
  const increment = () => count.value++
  return { count, doubled, increment }
}
```

前几篇一直在用组合式 API。它最大的优势是：**相关的逻辑聚在一起，且能抽出来复用**。选项式 API 里，一个功能的数据在 `data`、方法在 `methods`、计算属性在 `computed`，功能一多就东一块西一块。

## setup：组合式 API 的入口

`setup` 是组件创建时最先执行的函数，所有组合式 API 都在这里用：

```js
setup(props, context) {
  // 这里定义数据、计算属性、方法、生命周期
  return { /* 模板能访问的东西 */ }
}
```

关键点：

1. **setup 只执行一次**（组件创建时），不是每次渲染都执行；
2. **必须 return** 模板要用的东西；
3. 第一个参数是 `props`（响应式的）；
4. 第二个参数是 `context`（含 emit、attrs、slots）。

## 生命周期钩子

组件从创建到销毁有一串"时刻"，钩子让你在某个时刻插入代码：

```js
import { onMounted, onUpdated, onUnmounted } from 'vue'

setup() {
  onMounted(() => {
    console.log('组件挂载完成，DOM 可用了')
    // 常见用途：发请求、初始化第三方库、订阅事件
  })

  onUpdated(() => {
    console.log('数据变了，DOM 更新了')
  })

  onUnmounted(() => {
    console.log('组件销毁了')
    // 常见用途：清理定时器、取消订阅、移除事件监听
  })
}
```

完整生命周期顺序：

| 阶段 | 钩子 | 时机 |
|---|---|---|
| 创建 | `setup` | 组件初始化 |
| 挂载 | `onBeforeMount` / `onMounted` | DOM 插入页面前后 |
| 更新 | `onBeforeUpdate` / `onUpdated` | 数据变化、DOM 更新前后 |
| 卸载 | `onBeforeUnmount` / `onUnmounted` | 组件销毁前后 |

**最常用的是 `onMounted` 和 `onUnmounted`**：

```js
setup() {
  let timer = null
  onMounted(() => {
    timer = setInterval(() => console.log('tick'), 1000)
  })
  onUnmounted(() => {
    clearInterval(timer)   // 不清理就内存泄漏！
  })
}
```

> **为什么要配对清理？** 组件销毁后，定时器还在跑，回调里引用的数据已经不存在了——轻则报错，重则内存泄漏。凡是在 `onMounted` 里创建的"长期资源"，都要在 `onUnmounted` 里清理。

## provide / inject：跨层级传数据

props 只能父传子。如果父组件想传给"孙组件"甚至更深层，一层层传 props 很麻烦（每层都要声明）。`provide/inject` 就是为这个设计的：

```js
// 祖先组件：提供数据
setup() {
  const theme = ref('dark')
  provide('theme', theme)   // 提供，key 是 'theme'
}

// 任意后代组件：注入数据
setup() {
  const theme = inject('theme')   // 注入
  return { theme }
}
```

中间隔多少层都行，后代直接拿到。

**典型场景**：主题、语言、用户信息这类"全局配置"。

```js
// 提供者
provide('user', user)
provide('locale', 'zh-CN')

// 深层消费者
const user = inject('user', null)   // 第二个参数是默认值
```

> provide 的值如果应该是响应式的，传 ref 或 reactive——这样提供者改了，所有注入者都看到更新。

## composable：逻辑复用的终极形态

这是组合式 API 最强大的地方：**把一组相关的响应式逻辑抽成函数，在多个组件里复用**。

约定上，composable 是以 `use` 开头的函数：

```js
// useCounter.js —— 一个可复用的计数器逻辑
import { ref, computed } from 'vue'

export function useCounter(initial = 0) {
  const count = ref(initial)
  const doubled = computed(() => count.value * 2)
  const increment = () => count.value++
  const decrement = () => count.value--
  const reset = () => count.value = initial

  return { count, doubled, increment, decrement, reset }
}
```

在任何组件里用：

```js
setup() {
  const counter = useCounter(10)   // 一行接入完整功能
  return { ...counter }
}
```

每个调用 `useCounter` 的组件都拿到**独立的一份**状态（因为 ref 在函数内部创建）。这正是组合式 API 比选项式 API 擅长复用的原因。

### 实战：useMouse

一个追踪鼠标位置的 composable：

```js
import { ref, onMounted, onUnmounted } from 'vue'

export function useMouse() {
  const x = ref(0)
  const y = ref(0)

  const update = (e) => {
    x.value = e.pageX
    y.value = e.pageY
  }

  onMounted(() => window.addEventListener('mousemove', update))
  onUnmounted(() => window.removeEventListener('mousemove', update))

  return { x, y }
}
```

注意生命周期钩子也能在 composable 里用——它会自动关联到调用它的组件。这就把"监听鼠标 + 清理监听"这整套逻辑封装起来了。

### 实战：useFetch

```js
import { ref, watchEffect } from 'vue'

export function useFetch(url) {
  const data = ref(null)
  const loading = ref(true)
  const error = ref(null)

  watchEffect(async () => {
    loading.value = true
    try {
      const res = await fetch(url.value)   // url 变化时自动重新请求
      data.value = await res.json()
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  })

  return { data, loading, error }
}
```

使用：

```js
setup() {
  const url = ref('/api/users/1')
  const { data, loading, error } = useFetch(url)
  return { url, data, loading, error }
}
```

改 `url.value`，自动重新请求——这就是组合式 API 的表达力。

## composable 的约定

写好 composable 的几个要点：

1. **名字以 `use` 开头**——一眼就知道是 composable；
2. **只在 setup 或生命周期里调用**——因为它们依赖当前组件实例；
3. **返回 ref 而非 .value**——保持响应性，让调用方决定怎么用；
4. **副作用要清理**——在 composable 内部用 onUnmounted 配对；
5. **可以互相调用**——一个 composable 里用另一个，像搭积木。

## 小结

| 概念 | 作用 |
|---|---|
| `setup` | 组合式 API 的入口，只执行一次 |
| `onMounted` / `onUnmounted` | 挂载/销毁时做事，注意配对清理 |
| `provide` / `inject` | 跨层级传数据 |
| composable | 抽离可复用逻辑，以 `use` 开头 |

右边的 Demo 是一个生命周期实验室——你会看到每个钩子触发的时机，以及 composable 如何工作。

> **衔接源码系列**：setup 的执行时机、生命周期钩子的注册原理，在源码手记 09《setup 与生命周期真相》里逐行拆解。
