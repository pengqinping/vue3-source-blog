---
title: "入门 07 · 插槽与内容分发"
cardTitle: "插槽与内容分发"
slug: "07-slots"
order: 7
num: "07"
level: "进阶"
summary: "默认插槽、具名插槽、作用域插槽，让组件真正灵活"
demo: "demos/07-slots.html"
demoTitle: "作用域插槽表格"
digest: 默认插槽、具名插槽、作用域插槽——插槽让组件从"固定模板"变成"可定制容器"，是高级组件库的基石。
---

## props 不够用的地方

props 传的是**数据**。但有时候你想传的是**一段模板**：

```
┌─────────────────────────┐
│  Card 组件              │
│  ┌───────────────────┐  │
│  │ 这里放什么由父组件决定 │  │  ← 这就是插槽
│  └───────────────────┘  │
└─────────────────────────┘
```

比如一个卡片组件，边框和标题样式由组件自己定，但**内容**要由使用方填。这种"组件留个坑，父组件往里填内容"的机制，就是插槽（slot）。

## 默认插槽

最简单的插槽——组件里放一个 `<slot>` 作为"占位符"：

```js
// 子组件 Card
const Card = {
  template: `
    <div class="card">
      <div class="card-header">卡片标题</div>
      <div class="card-body">
        <slot></slot>   <!-- 父组件的内容会插到这里 -->
      </div>
    </div>
  `
}
```

父组件在标签之间写内容：

```html
<Card>
  <p>这段内容会填进 slot 的位置</p>
</Card>
```

渲染结果：

```html
<div class="card">
  <div class="card-header">卡片标题</div>
  <div class="card-body">
    <p>这段内容会填进 slot 的位置</p>
  </div>
</div>
```

**插槽里可以放任何东西**——文字、HTML、甚至其他组件。

### 后备内容

父组件没提供内容时，可以显示默认值：

```html
<slot>这是默认内容</slot>
```

## 具名插槽：多个坑位

一个组件需要多个插槽位置时，给它们起名字：

```js
// 子组件 Layout
const Layout = {
  template: `
    <div class="layout">
      <header><slot name="header"></slot></header>
      <main><slot></slot></main>            <!-- 默认插槽 -->
      <footer><slot name="footer"></slot></footer>
    </div>
  `
}
```

父组件用 `v-slot`（简写 `#`）指定内容去哪个坑：

```html
<Layout>
  <template #header>
    <h1>网站标题</h1>
  </template>

  <p>这是主体内容，进默认插槽</p>

  <template #footer>
    <p>版权信息</p>
  </template>
</Layout>
```

- `<template #header>`：内容送进名为 `header` 的插槽；
- 没包在 template 里的内容：送进默认插槽；
- `#` 是 `v-slot:` 的简写，`#header` = `v-slot:header`。

> 旧写法 `slot="header"` 已废弃，现在统一用 `v-slot` / `#`。

## 作用域插槽：子组件传数据给插槽

这是插槽最强大的形态——**子组件把数据传给父组件写的插槽内容**。

场景：一个列表组件负责渲染列表和样式，但每一项"长什么样"由父组件决定。父组件需要拿到当前项的数据才能渲染——这就是作用域插槽。

```js
// 子组件 TodoList
const TodoList = {
  setup() {
    const items = ref([
      { id: 1, text: '学 Vue', done: true },
      { id: 2, text: '写 demo', done: false }
    ])
    return { items }
  },
  template: `
    <ul class="todo-list">
      <li v-for="item in items" :key="item.id">
        <!-- 把 item 作为插槽 prop 传出去 -->
        <slot name="item" :item="item" :index="item.id"></slot>
      </li>
    </ul>
  `
}
```

父组件接收并使用：

```html
<TodoList>
  <template #item="{ item, index }">
    <span :class="{ done: item.done }">
      {{ index }}. {{ item.text }}
    </span>
  </template>
</TodoList>
```

关键语法：`#item="{ item, index }"` —— 等号右边是个解构，接收子组件通过 `<slot :item="..." :index="...">` 传出的所有属性。

**数据流方向总结**：

```
父 → 子：props（数据）
子 → 父：emits（事件）
子 → 父的插槽：slot props（作用域插槽的数据）
```

## 动态插槽名

插槽名也可以是动态的：

```html
<template #[dynamicSlotName]>
  内容
</template>
```

## 完整实战：可定制表格

一个用作用域插槽实现的通用表格：

```js
const DataTable = {
  props: {
    columns: Array,   // [{ key: 'name', label: '姓名' }, ...]
    rows: Array
  },
  template: `
    <table class="data-table">
      <thead>
        <tr>
          <th v-for="col in columns" :key="col.key">{{ col.label }}</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in rows" :key="i">
          <td v-for="col in columns" :key="col.key">
            <!-- 每个单元格都可通过插槽定制 -->
            <slot :name="'cell-' + col.key" :row="row" :value="row[col.key]">
              {{ row[col.key] }}   <!-- 默认显示原值 -->
            </slot>
          </td>
          <td>
            <slot name="actions" :row="row"></slot>
          </td>
        </tr>
      </tbody>
    </table>
  `
}
```

父组件定制某列：

```html
<DataTable :columns="cols" :rows="users">
  <template #cell-status="{ value }">
    <span :class="value === 'active' ? 'on' : 'off'">
      {{ value === 'active' ? '在线' : '离线' }}
    </span>
  </template>
  <template #actions="{ row }">
    <button @click="edit(row)">编辑</button>
  </template>
</DataTable>
```

表格结构由组件管，单元格渲染由父组件定制——这正是 Element Plus、Ant Design Vue 等组件库的实现思路。

## 什么时候用插槽

| 需求 | 用什么 |
|---|---|
| 传数据给子组件 | props |
| 子组件通知父组件 | emits |
| 往组件里填固定内容 | 默认插槽 |
| 多个内容区域 | 具名插槽 |
| 子组件的每项是父组件渲染的 | 作用域插槽 |

## 小结

- 插槽 = 组件里的"内容占位符"；
- **默认插槽**：一个坑，`<slot>` + 直接写内容；
- **具名插槽**：多个坑，`<slot name="x">` + `<template #x>`；
- **作用域插槽**：子组件传数据给插槽内容，`<slot :prop="v">` + `#x="{ prop }"`；
- 插槽是构建灵活、可复用组件库的核心工具。

右边的 Demo 是一个作用域插槽表格——切换定制方式，看内容如何变化。

> **衔接源码系列**：插槽编译后是什么？`slots` 如何作为 setup 上下文的一部分？见源码手记 09《setup 与生命周期真相》。
