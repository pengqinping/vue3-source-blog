---
title: "入门 08 · v-model 进阶与表单"
cardTitle: "v-model 进阶与表单"
slug: "08-vmodel-deep"
order: 8
num: "08"
level: "进阶"
summary: "组件上的 v-model、多个 v-model、修饰符，表单不再混乱"
demo: "demos/08-vmodel.html"
demoTitle: "自定义 v-model 组件"
digest: 组件上的 v-model、多个 v-model、自定义修饰符——彻底搞懂这个语法糖的展开形式，表单处理不再混乱。
---

## 回顾：v-model 是语法糖

在原生输入框上，`v-model` 等价于"绑 value + 监听 input"：

```html
<input v-model="name">
<!-- 等价于 -->
<input :value="name" @input="name = $event.target.value">
```

这个理解是掌握进阶用法的基础。因为**组件上的 v-model，本质是同一套思路的推广**。

## 组件上的 v-model

组件也可以支持 v-model：

```html
<MyInput v-model="username" />
```

它等价于什么？

```html
<MyInput
  :modelValue="username"
  @update:modelValue="username = $event"
/>
```

看出规律了吗：

- `v-model` 默认传递一个叫 **`modelValue`** 的 prop；
- 默认监听一个叫 **`update:modelValue`** 的事件。

所以子组件要支持 v-model，只需做两件事：

```js
const MyInput = {
  props: ['modelValue'],        // 1. 接收 modelValue
  emits: ['update:modelValue'], // 2. 声明更新事件
  template: `
    <input
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
    >
  `
}
```

数据流完整闭环：

```
父 username ──modelValue(props)──> 子显示
父 username <──update:modelValue(emit)── 子通知新值
```

**这不是 Vue 的特殊机制，就是 props + emits 的组合**——v-model 只是把这套常见模式封装成了语法糖。

## 多个 v-model

一个组件可以同时双向绑定多个值：

```html
<UserForm
  v-model:name="user.name"
  v-model:age="user.age"
/>
```

子组件：

```js
const UserForm = {
  props: ['name', 'age'],
  emits: ['update:name', 'update:age'],
  template: `
    <input :value="name" @input="$emit('update:name', $event.target.value)">
    <input :value="age" type="number" @input="$emit('update:age', +$event.target.value)">
  `
}
```

带参数的 v-model（`v-model:name`）对应：

- prop：`name`
- 事件：`update:name`

前缀从 `modelValue` 变成了参数名。

## v-model 修饰符

### 内置修饰符

原生输入上的三个修饰符：

```html
<input v-model.trim="name">     <!-- 自动去首尾空格 -->
<input v-model.number="age">    <!-- 自动转数字 -->
<input v-model.lazy="msg">      <!-- 失焦/回车才同步，不是每次输入 -->
```

### 自定义修饰符

组件可以定义自己的修饰符。比如实现一个 `.uppercase`：

```html
<MyInput v-model.uppercase="text" />
```

子组件通过 `modelModifiers` prop 拿到修饰符对象：

```js
const MyInput = {
  props: {
    modelValue: String,
    modelModifiers: { default: () => ({}) }   // 自动传入的修饰符
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const onInput = (e) => {
      let value = e.target.value
      if (props.modelModifiers.uppercase) {
        value = value.toUpperCase()   // 自定义逻辑
      }
      emit('update:modelValue', value)
    }
    return { onInput }
  },
  template: `<input :value="modelValue" @input="onInput">`
}
```

`modelModifiers` 是个对象，用了哪些修饰符就是哪些键为 true：`{ uppercase: true }`。

带参数的 v-model，修饰符 prop 叫 `{参数名}Modifiers`，例如 `v-model:name.uppercase` → `nameModifiers`。

## 表单控件全览

不同控件上 v-model 绑定的值类型不同：

```html
<!-- 文本：字符串 -->
<input v-model="text">

<!-- 多行文本：字符串 -->
<textarea v-model="text"></textarea>

<!-- 单个复选框：boolean -->
<input type="checkbox" v-model="agreed">

<!-- 多个复选框：数组（同 value 的被选中） -->
<input type="checkbox" v-model="hobbies" value="reading">
<input type="checkbox" v-model="hobbies" value="coding">

<!-- 单选按钮：字符串 -->
<input type="radio" v-model="gender" value="male">
<input type="radio" v-model="gender" value="female">

<!-- 下拉框：选中的 value -->
<select v-model="city">
  <option value="bj">北京</option>
  <option value="sh">上海</option>
</select>

<!-- 多选下拉：数组 -->
<select v-model="cities" multiple>
  <option value="bj">北京</option>
  <option value="sh">上海</option>
</select>
```

### checkbox 的 true/false 值

默认是 true/false，可以自定义：

```html
<input
  type="checkbox"
  v-model="status"
  :true-value="'active'"
  :false-value="'inactive'"
>
```

### select 的 value 绑定

option 的 value 可以是对象（不只是字符串）：

```html
<select v-model="selected">
  <option v-for="u in users" :key="u.id" :value="u">
    {{ u.name }}
  </option>
</select>
```

此时 `selected` 是整个对象，非常方便。

## 表单校验的思路

Vue 本身不做表单校验，但组合式 API 让这变得简单：

```js
setup() {
  const form = reactive({ email: '', password: '' })
  const errors = reactive({})

  const validate = () => {
    errors.email = form.email.includes('@') ? '' : '邮箱格式不对'
    errors.password = form.password.length >= 6 ? '' : '至少 6 位'
    return !errors.email && !errors.password
  }

  const submit = () => {
    if (!validate()) return
    // 提交逻辑
  }

  return { form, errors, submit }
}
```

模板显示错误：

```html
<input v-model="form.email">
<span class="error">{{ errors.email }}</span>
```

生产项目通常用 VeeValidate 等库，但原理就是"用响应式数据存错误 + computed/watch 触发校验"。

## 小结

| 用法 | 对应机制 |
|---|---|
| `v-model="x"` | `:modelValue` + `@update:modelValue` |
| `v-model:foo="x"` | `:foo` + `@update:foo` |
| `.trim` / `.number` / `.lazy` | 内置修饰符 |
| 自定义修饰符 | `modelModifiers` prop |

**一句话记住**：v-model 就是 props + emits 的语法糖，理解展开形式后一切迎刃而解。

右边的 Demo 是一个自定义 v-model 组件——试着输入，看数据如何双向流动，并体验修饰符的效果。

> **衔接源码系列**：编译器如何把 `v-model` 展开成 props + emits？见源码手记 05《编译器三步走》。
