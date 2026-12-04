---
title: "入门 09 · Teleport 与过渡动画"
cardTitle: "Teleport 与过渡动画"
slug: "09-teleport-transition"
order: 9
num: "09"
level: "进阶"
summary: "把 DOM 传送到任意位置，用 Transition 做优雅的进入/离开动画"
demo: "demos/09-teleport.html"
demoTitle: "模态框 + 过渡动画"
digest: Teleport 把 DOM 传送到任意位置，Transition 让元素进出有动画。这两个"空间与时间"的工具，让界面体验更专业。
---

## Teleport：把 DOM 送到别处

有些 UI 逻辑上属于当前组件，但**视觉上必须出现在页面的另一个位置**——典型如模态框、Toast、下拉菜单。

问题在于：组件渲染的 DOM 默认挂在父组件的容器里。如果父容器有 `overflow: hidden`、`z-index` 或 `transform`，弹窗就会被裁剪或遮挡。

`Teleport` 解决这个问题——把这一段 DOM "传送"到指定的目标位置：

```html
<Teleport to="body">
  <div class="modal">
    <p>我是模态框</p>
  </div>
</Teleport>
```

`to="body"` 表示把里面的内容渲染到 `<body>` 下，而不是当前的父容器。这样就不受父容器样式影响了。

### 完整模态框

```js
const Modal = {
  setup() {
    const isOpen = ref(false)
    const open = () => isOpen.value = true
    const close = () => isOpen.value = false
    return { isOpen, open, close }
  },
  template: `
    <button @click="open">打开弹窗</button>

    <Teleport to="body">
      <div v-if="isOpen" class="modal-overlay" @click.self="close">
        <div class="modal">
          <h3>标题</h3>
          <p>内容</p>
          <button @click="close">关闭</button>
        </div>
      </div>
    </Teleport>
  `
}
```

逻辑上这个模态框属于 Modal 组件（状态 `isOpen` 在组件内），但 DOM 被传送到 body——两全其美。

### to 的写法

```html
<Teleport to="body">...</Teleport>            <!-- CSS 选择器 -->
<Teleport to="#modal-root">...</Teleport>     <!-- id -->
<Teleport to=".layer">...</Teleport>          <!-- class -->
```

目标元素必须**在 Teleport 之前已存在**。

### 条件传送与禁用

```html
<Teleport to="body" :disabled="!isMobile">
  ...
</Teleport>
```

`disabled` 为 true 时不传送，内容留在原位。

## Transition：进入与离开动画

元素出现和消失时加动画，体验会好很多。`Transition` 包裹单个元素：

```html
<button @click="show = !show">切换</button>

<Transition name="fade">
  <p v-if="show">Hello Vue</p>
</Transition>
```

Vue 会在元素进入/离开时自动加上这些 class：

```
进入：fade-enter-from → fade-enter-active → fade-enter-to
离开：fade-leave-from → fade-leave-active → fade-leave-to
```

你只需写 CSS：

```css
.fade-enter-active, .fade-leave-active {
  transition: opacity .3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
```

六个 class 的含义：

| class | 时机 |
|---|---|
| `-enter-from` | 进入的起始状态 |
| `-enter-active` | 进入过程（放 transition/animation） |
| `-enter-to` | 进入的结束状态 |
| `-leave-from` | 离开的起始状态 |
| `-leave-active` | 离开过程 |
| `-leave-to` | 离开的结束状态 |

### 常用动画：滑动 + 淡入

```css
/* 从右侧滑入 */
.slide-enter-active, .slide-leave-active {
  transition: all .3s ease;
}
.slide-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.slide-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}
```

### 配合 Teleport 做弹窗动画

```html
<Teleport to="body">
  <Transition name="modal">
    <div v-if="isOpen" class="overlay">
      <div class="modal">...</div>
    </div>
  </Transition>
</Teleport>
```

两者组合是模态框的标准做法。

## TransitionGroup：列表动画

多个元素的列表用 `TransitionGroup`：

```html
<TransitionGroup name="list" tag="ul">
  <li v-for="item in items" :key="item.id">{{ item.text }}</li>
</TransitionGroup>
```

```css
.list-move, .list-enter-active, .list-leave-active {
  transition: all .3s ease;
}
.list-enter-from, .list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
/* 让离开的元素脱离文档流，其他元素才能平滑移动 */
.list-leave-active {
  position: absolute;
}
```

`.list-move` 是关键——它让列表中其他元素的位移也有动画，增删项时特别顺滑。

> **别忘记 `:key`**：TransitionGroup 靠 key 追踪每个元素，没有 key 动画会失效或错乱。

## Transition 的模式

同一时刻只有一个元素切换时（如 v-if / v-else），默认进入和离开是同时进行的。有时你想要"先离开完再进入"：

```html
<Transition name="fade" mode="out-in">
  <component :is="currentComponent" />
</Transition>
```

- `mode="out-in"`：旧的先离开，新的再进入；
- `mode="in-out"`：新的先进入，旧的再离开。

## 生命周期钩子

需要更精细的控制时，可以用 JS 钩子：

```html
<Transition
  @before-enter="onBeforeEnter"
  @enter="onEnter"
  @after-enter="onAfterEnter"
  @leave="onLeave"
>
  <div v-if="show">...</div>
</Transition>
```

常配合动画库（如 GSAP）使用。

## 无障碍访问的小提醒

做弹窗时记得：

```html
<Teleport to="body">
  <div v-if="isOpen" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <h3 id="modal-title">标题</h3>
    ...
  </div>
</Teleport>
```

关注点：

- 弹窗打开时，键盘焦点应移入弹窗；
- 按 Esc 应能关闭；
- 背景内容应对屏幕阅读器隐藏。

## 小结

| 工具 | 作用 | 典型场景 |
|---|---|---|
| `Teleport` | DOM 传送 | 模态框、Toast、下拉 |
| `Transition` | 单元素动画 | 显示/隐藏 |
| `TransitionGroup` | 列表动画 | 增删项、排序 |
| `mode` | 切换时序 | 组件切换 |

右边的 Demo 是一个带过渡动画的模态框——点击按钮，看 Teleport + Transition 的组合效果。

> **衔接源码系列**：Teleport 如何在渲染器中实现"传送"？见源码手记 10《KeepAlive LRU 缓存》所在的运行时章节；Transition 的 class 处理也在渲染器的 patch 流程中。
