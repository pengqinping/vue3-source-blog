---
title: "入门 03 · 响应式：ref 与 reactive"
cardTitle: "响应式：ref 与 reactive"
slug: "03-reactive"
order: 3
num: "03"
level: "基础"
summary: "为什么 ref 要 .value？reactive 又是什么？用最直观的方式理解响应式"
demo: "demos/03-reactive.html"
demoTitle: "响应式数据实时观察器"
digest: 响应式是 Vue 的心脏。用最直观的方式讲清 ref 与 reactive 的区别、各自的使用场景，以及 .value 背后的原因。
---

## 响应式到底在解决什么问题

先看一段"不响应"的代码：

```js
let count = 0
let doubled = count * 2

count = 1
console.log(doubled)   // 还是 0！它不会跟着变
```

普通 JavaScript 变量之间没有任何"联动"关系。`doubled` 在赋值的那一刻就算好了，之后 `count` 怎么变都和它无关。

Vue 的响应式要解决的就是这件事：**当数据变化时，自动重新计算依赖它的东西，并更新界面**。

```js
const count = ref(0)
const doubled = computed(() => count.value * 2)

count.value = 1
console.log(doubled.value)   // 2！自动重算了
```

## ref：装任何值的"响应式盒子"

`ref` 可以包装**任何类型**的值——数字、字符串、对象都行：

```js
const count = ref(0)                    // 数字
const name = ref('Vue')                 // 字符串
const user = ref({ name: '张三', age: 20 })  // 对象
```

读写规则：

- **JS 里**：必须 `.value`——`count.value = 1`
- **模板里**：自动解包，直接 `{{ count }}`

### 为什么必须有 .value

因为原始值（number、string、boolean）没有"属性"可以被监听。Vue 没有办法拦截"一个变量的重新赋值"——那是纯粹的内存写入。

唯一的办法是把值**装进一个对象**，给这个对象一个 `value` 属性。读写 `.value` 就是读写对象属性，这才有拦截的机会。

```js
// 概念示意（不是真实源码）
const myRef = {
  get value()  { track(); return inner },   // 读：记下"谁在看我"
  set value(v) { inner = v; trigger() }     // 写：通知"看我的人"重新执行
}
```

这就是 `.value` 的全部理由——**它不是语法糖，是拦截点本身**。丢掉 `.value`，就丢掉了响应式。

## reactive：直接让对象响应式

`reactive` 只接受对象，用起来更自然——不需要 `.value`：

```js
const user = reactive({ name: '张三', age: 20 })

user.age = 21           // 直接改，没有 .value
console.log(user.age)   // 21
```

模板里也直接用：

```html
<p>{{ user.name }} 今年 {{ user.age }} 岁</p>
```

`reactive` 的底层是 `Proxy`——它给整个对象套了一层代理，拦截所有属性的读写。和 `ref` 的关系是：

> `ref` 用 `.value` 这个"属性"来拦截；`reactive` 用 `Proxy` 拦截对象的每个属性。

## ref 还是 reactive？怎么选

这是最常被问的问题。给一个简单粗暴的结论：

| 场景 | 推荐 |
|---|---|
| 基础类型（数字、字符串、布尔） | `ref` |
| 需要重新赋值的对象（如 `user = {...}`） | `ref` |
| 结构固定的对象/数组 | `reactive` |
| 通用逻辑封装（composable） | `ref` |

**一个更简单的经验法则**：默认全用 `ref`，只有当你明确想省掉 `.value` 且对象结构稳定时才用 `reactive`。

为什么？因为 `ref` 能装任何东西，不会有"忘了用 reactive 导致不响应"的坑。而 `reactive` 有两个经典陷阱：

```js
// 陷阱 1：解构会失去响应性
const user = reactive({ name: '张三' })
const { name } = user      // ❌ name 变成了普通变量！
name = '李四'              // 界面不会更新

// 陷阱 2：重新赋值整个对象会丢失响应性
let user = reactive({ name: '张三' })
user = { name: '李四' }    // ❌ 新对象没被代理
```

用 `ref` 就没这些问题：

```js
const user = ref({ name: '张三' })
user.value = { name: '李四' }    // ✅ 整个替换也没问题
```

## 深层响应：嵌套对象也是响应的

无论是 `ref` 还是 `reactive`，嵌套的对象属性都是响应式的：

```js
const user = reactive({
  name: '张三',
  address: { city: '北京' }
})

user.address.city = '上海'   // ✅ 深层属性也响应
```

Vue 会在读取时递归地把嵌套对象也变成响应式（按需，不是一次性全遍历）。

如果你不需要深层响应（比如大列表只要整体替换），可以用浅层版本：

- `shallowRef`：只跟踪 `.value` 本身的替换，不深入内部；
- `shallowReactive`：只响应第一层属性。

这是性能优化的高级技巧，入门阶段知道存在即可。

## readonly：防止误改

想让数据只读？用 `readonly`：

```js
const original = reactive({ count: 0 })
const copy = readonly(original)

copy.count++   // ⚠️ 警告：不能修改 readonly 值
original.count++  // ✅ 原对象仍可改
```

常用于传递配置给子组件，防止子组件意外修改。

## toRefs：安全解构 reactive

前面说过解构 `reactive` 会失去响应性。`toRefs` 就是解药——它把对象的每个属性都转成 ref：

```js
const user = reactive({ name: '张三', age: 20 })
const { name, age } = toRefs(user)   // ✅ 都是 ref 了

name.value = '李四'   // 界面更新
```

这在组合式 API 里非常常用（后面第 06 篇会大量用到）。

## 小结

| | ref | reactive |
|---|---|---|
| 接受类型 | 任意 | 仅对象 |
| 读改方式 | `.value` | 直接访问 |
| 底层机制 | 对象的 get/set | Proxy |
| 解构 | 安全 | 需 toRefs |
| 整体替换 | 支持 | 会失效 |
| 推荐度 | ⭐ 默认选它 | 特定场景 |

记住一句话：**ref 是万能盒子，reactive 是对象的快捷方式。**

右边的 Demo 是一个响应式观察器——修改数据时，你能实时看到 ref 和 reactive 的差异。

> **衔接源码系列**：`ref` 的 get/set 拦截、`reactive` 的 Proxy 拦截、`toRefs` 的实现，分别在源码手记 01《Proxy 响应式的地基》和 03《ref/computed 缓存真相》中逐行拆解。
