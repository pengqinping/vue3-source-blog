---
title: "入门 02 · 模板语法与指令"
cardTitle: "模板语法与指令"
slug: "02-template-directives"
order: 2
num: "02"
level: "基础"
summary: "插值、v-bind、v-if、v-for、v-on、v-model 一次讲透，指令是模板的动词"
demo: "demos/02-directives.html"
demoTitle: "指令互动实验室"
digest: 插值和指令是 Vue 模板的全部动词。逐个拆解 v-bind、v-if、v-for、v-on、v-model，让你能读懂任何 Vue 模板。
---

## 模板 = HTML + 两种特殊语法

Vue 的模板就是普通 HTML，只多了两类东西：

1. **插值** `{{ }}`：把数据文本插进页面；
2. **指令** `v-` 开头：给元素加上特殊行为。

除此之外都是原生 HTML。这就是 Vue 模板易学的原因——你已有的 HTML 知识全部有效。

## 插值：{{ }} 里能写什么

```html
<p>{{ message }}</p>              <!-- 变量 -->
<p>{{ count + 1 }}</p>            <!-- 表达式 -->
<p>{{ ok ? '是' : '否' }}</p>      <!-- 三元 -->
<p>{{ message.split('').reverse().join('') }}</p>  <!-- 方法调用 -->
```

`{{ }}` 里可以写**任意 JavaScript 表达式**，但只能有一个表达式，不能写语句（如 `if`、变量声明）。

> 插值输出的永远是纯文本。想输出 HTML，要用 `v-html`（但注意 XSS 风险，永远不要渲染用户输入）。

## v-bind：把数据绑定到属性

插值管的是"标签之间的文字"，而 `v-bind` 管的是"标签上的属性"：

```html
<!-- 完整写法 -->
<img v-bind:src="avatarUrl" v-bind:alt="userName">

<!-- 简写：一个冒号 -->
<img :src="avatarUrl" :alt="userName">
```

不只是 `src`，任何属性都能绑：

```html
<button :disabled="isLoading" :class="{ active: isActive }" :style="{ color: textColor }">
  提交
</button>
```

- `:disabled="isLoading"`：`isLoading` 为 true 时按钮禁用；
- `:class="{ active: isActive }"`：`isActive` 为 true 时加上 `active` 类；
- `:style="{ color: textColor }"`：动态设置样式。

**class 和 style 的对象写法是高频技巧**——键是要加的类/样式，值是布尔或数据，非常直观。

## v-if / v-show：条件显示

```html
<p v-if="score >= 90">优秀</p>
<p v-else-if="score >= 60">及格</p>
<p v-else>不及格</p>
```

`v-if` 是真正的"创建/销毁"元素——条件为 false 时元素根本不在 DOM 里。

`v-show` 则只是切换 `display: none`：

```html
<p v-show="isVisible">这段可能看不见</p>
```

| 对比 | v-if | v-show |
|---|---|---|
| 机制 | 创建/销毁 DOM | 切换 display |
| 切换开销 | 高 | 低 |
| 初始渲染 | 条件 false 时更省 | 无论条件都要渲染 |
| 适用 | 很少切换 | 频繁切换 |

> `v-if` 和 `v-for` 用在同一元素时，`v-if` 优先级更高（Vue 3），意味着 `v-if` 里拿不到 `v-for` 的变量——这是个经典坑。

## v-for：循环渲染

```html
<ul>
  <li v-for="(item, index) in items" :key="item.id">
    {{ index + 1 }}. {{ item.name }}
  </li>
</ul>
```

- `item` 是当前项，`index` 是下标（从 0 开始）；
- `:key` 是**必须加**的——它给每个节点一个唯一身份，Vue 靠它高效复用 DOM。

遍历对象也很常见：

```html
<li v-for="(value, key, index) in user">
  {{ index }}. {{ key }}: {{ value }}
</li>
```

**为什么 key 这么重要？** 当列表顺序变化（插入、删除、排序）时，Vue 靠 key 认出"哪个节点还是原来那个"，避免错误复用。这就是为什么不能用 index 当 key（插入一项后所有 index 都变了）。这个机制在源码系列 08《diff 算法与 LIS》里有完整拆解。

## v-on：监听事件

```html
<button v-on:click="handleClick">点我</button>
<button @click="handleClick">点我（简写）</button>
```

事件修饰符能省掉大量样板代码：

```html
<form @submit.prevent="onSubmit">      <!-- 阻止默认提交 -->
<button @click.stop="onClick">          <!-- 阻止冒泡 -->
<input @keyup.enter="onEnter">          <!-- 回车才触发 -->
<div @click.once="onOnce">              <!-- 只触发一次 -->
```

常用修饰符：`.prevent`（阻止默认行为）、`.stop`（阻止冒泡）、`.self`（只在自身触发）、`.once`（只触发一次）、`.enter` 等按键修饰符。

## v-model：双向绑定的语法糖

这是最"魔法"的指令。表单输入和数据的双向同步，一行搞定：

```html
<input v-model="message">
<p>你输入的是：{{ message }}</p>
```

它其实是两个东西的合体：

```html
<!-- v-model="message" 等价于： -->
<input
  :value="message"
  @input="message = $event.target.value"
>
```

即"把数据绑到 value" + "输入时把新值写回数据"。理解了这个等价关系，v-model 就不再神秘。

`v-model` 在不同控件上表现不同：

```html
<input v-model="text">                    <!-- 文本 -->
<textarea v-model="text">                 <!-- 多行文本 -->
<input type="checkbox" v-model="checked"> <!-- 复选框 → boolean -->
<input type="checkbox" v-model="hobbies" value="reading">  <!-- 多个复选框 → 数组 -->
<select v-model="selected">               <!-- 下拉 → 选中的 value -->
```

修饰符也很好用：

```html
<input v-model.trim="name">     <!-- 自动 trim -->
<input v-model.number="age">    <!-- 自动转数字 -->
<input v-model.lazy="msg">      <!-- 失焦才同步 -->
```

## 一图速查

| 指令 | 作用 | 简写 |
|---|---|---|
| `v-bind` | 绑定属性 | `:` |
| `v-on` | 绑定事件 | `@` |
| `v-if` | 条件渲染 | — |
| `v-show` | 显示切换 | — |
| `v-for` | 列表渲染 | — |
| `v-model` | 双向绑定 | — |
| `v-html` | 输出 HTML | — |

## 小结

插值和指令构成了 Vue 模板的全部词汇。真正要记住的只有一件事：**指令是"数据变化时如何更新 DOM"的声明**。你描述规则，Vue 负责执行。

右边的 Demo 把这些指令放进了同一个实验室——改数据、点按钮，观察每条指令的效果。

> **衔接源码系列**：`v-model` 在组件上如何工作？编译器把模板编译成什么？见源码手记 05《编译器三步走》，那里会把 `v-model` 展开成真实的 render 函数。
