---
title: "入门 04 · 计算属性与侦听器"
cardTitle: "计算属性与侦听器"
slug: "04-computed-watch"
order: 4
num: "04"
level: "基础"
summary: "computed 缓存与惰性求值、watch 与 watchEffect 的时机差异"
demo: "demos/04-computed-watch.html"
demoTitle: "购物车：computed 与 watch 实战"
digest: computed 会缓存、watch 会追踪变化、watchEffect 自动收集依赖。搞清三者的时机差异，写出高效又正确的响应式逻辑。
---

## computed：会缓存的派生值

有些数据不是原始数据，而是**从别的数据算出来的**：

```js
const items = ref([
  { name: '苹果', price: 5, qty: 2 },
  { name: '香蕉', price: 3, qty: 4 }
])

// ❌ 每次都重算，即使 items 没变
const total = items.value.reduce((s, i) => s + i.price * i.qty, 0)
```

如果只是显示一次还好，但如果模板里用了、别的地方也用了，这个 reduce 会反复执行。`computed` 解决的就是这个：**缓存结果，依赖不变就不重算**。

```js
const total = computed(() =>
  items.value.reduce((s, i) => s + i.price * i.qty, 0)
)
```

- `total` 是个 ref（读要 `.value`，模板里不用）；
- 第一次读时计算并缓存；
- 之后读，只要 `items` 没变，直接返回缓存；
- `items` 一变，标记"脏"；下次读时重新计算。

**computed 的两个关键特性**：

1. **缓存**：依赖不变时零成本；
2. **惰性**：依赖变了也不立即重算，等有人来读才算。

## computed vs 方法

上面的例子也可以写成方法：

```js
const getTotal = () => items.value.reduce((s, i) => s + i.price * i.qty, 0)
```

模板里 `{{ getTotal() }}`。区别在哪？

| | computed | 方法 |
|---|---|---|
| 缓存 | ✅ 有 | ❌ 每次调用都重算 |
| 何时执行 | 依赖变化时 + 读取时 | 每次调用 |
| 适用 | 派生数据、开销大的计算 | 事件处理、一次性动作 |

**经验法则**：只要结果是"从响应式数据算出来的值"，就用 computed。

## computed 应该是"纯"的

```js
// ❌ 错误：computed 里做副作用
const total = computed(() => {
  items.value.push(...)      // 别改数据！
  console.log('计算了')       // 调试可以，但别做正经副作用
  return sum
})
```

computed 的职责只有一个：**根据依赖产出一个值**。它应该是纯函数——不修改数据、不发请求、不操作 DOM。副作用交给 watch。

## watch：观察数据变化做副作用

当你需要在数据变化时"做点什么"（发请求、写 localStorage、打印日志），用 `watch`：

```js
const count = ref(0)

watch(count, (newVal, oldVal) => {
  console.log(`从 ${oldVal} 变成 ${newVal}`)
  localStorage.setItem('count', newVal)
})
```

- 第一个参数：要监听的数据源（ref、reactive、getter 函数或数组）；
- 第二个参数：变化时的回调，拿到新值和旧值；
- 注意：**只有值真的变了才触发**（基本类型比较值，对象比较引用）。

### 监听 reactive 的某个属性

不能直接监听属性，要用 getter 函数：

```js
const user = reactive({ name: '张三', age: 20 })

// ❌ 无效
watch(user.age, (n) => {})

// ✅ 用 getter
watch(() => user.age, (n, o) => {
  console.log('年龄变了', o, '→', n)
})
```

### 监听多个源

```js
watch([firstName, lastName], ([newFirst, newLast], [oldFirst, oldLast]) => {
  console.log('名字改了')
})
```

### 深度监听

```js
const user = reactive({ address: { city: '北京' } })

watch(() => user.address, (v) => {
  console.log('地址变了')
}, { deep: true })   // 深度监听嵌套属性
```

`deep: true` 会递归追踪所有嵌套属性，开销较大，能用 getter 精确监听就别用 deep。

### 立即执行

```js
watch(count, (v) => {
  console.log('当前值', v)
}, { immediate: true })   // 创建时立即执行一次
```

## watchEffect：自动收集依赖

`watchEffect` 不需要你指定监听谁——它会**自动追踪回调里读到的所有响应式数据**：

```js
const count = ref(0)
const user = reactive({ name: '张三' })

watchEffect(() => {
  // 自动追踪 count 和 user.name
  console.log(`${user.name} 点了 ${count.value} 次`)
})
```

只要 `count` 或 `user.name` 任一变化，回调就重新执行。

### watch vs watchEffect

| | watch | watchEffect |
|---|---|---|
| 依赖来源 | 明确指定 | 自动收集 |
| 拿到旧值 | ✅ 可以 | ❌ 不可以 |
| 首次执行 | 默认不执行 | 立即执行 |
| 适用 | 需要旧值、精确控制 | 依赖多个、逻辑简单 |

**经验法则**：需要旧值或精确控制时用 `watch`；只是"数据变了就重新跑一段逻辑"用 `watchEffect`。

## 回调时机：flush

默认情况下，watch 的回调在**组件更新之前**执行。想改成之后：

```js
watch(count, (v) => { ... }, { flush: 'post' })
```

- `pre`（默认）：组件更新前；
- `post`：组件更新后（能拿到更新后的 DOM）；
- `sync`：同步执行（每次变化立即执行，很少用）。

## 完整实战：购物车

把三者合起来看一个购物车：

```js
const items = ref([
  { name: '苹果', price: 5, qty: 2 },
  { name: '香蕉', price: 3, qty: 4 }
])

// computed：派生数据，自动缓存
const total = computed(() =>
  items.value.reduce((s, i) => s + i.price * i.qty, 0)
)
const count = computed(() =>
  items.value.reduce((s, i) => s + i.qty, 0)
)

// watch：副作用，持久化
watch(items, (v) => {
  localStorage.setItem('cart', JSON.stringify(v))
}, { deep: true })

// watchEffect：自动追踪，更新标题
watchEffect(() => {
  document.title = `购物车(${count.value}) - ¥${total.value}`
})
```

分工清晰：**computed 算值，watch/watchEffect 做副作用**。

右边的 Demo 就是这个购物车的交互版——改数量，观察 computed 如何重算、watch 如何触发。

## 小结

| 工具 | 用途 | 关键特性 |
|---|---|---|
| `computed` | 派生数据 | 缓存 + 惰性 + 纯 |
| `watch` | 观察变化做副作用 | 精确指定、能拿旧值 |
| `watchEffect` | 自动追踪的副作用 | 自动收集、立即执行 |

一句话记住：**要"值"用 computed，要"做事"用 watch，懒得指定依赖就用 watchEffect。**

> **衔接源码系列**：computed 的 DIRTY 标记与惰性求值、watch 的调度器，分别在源码手记 03《ref/computed 缓存真相》和 04《watch 与调度器》中逐行拆解。
