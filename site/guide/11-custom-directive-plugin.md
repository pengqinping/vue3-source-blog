---
title: "入门 11 · 自定义指令与插件"
cardTitle: "自定义指令与插件"
slug: "11-custom-directive-plugin"
order: 11
num: "11"
level: "高级"
summary: "封装 v-focus、v-copy 等自定义指令，用插件组织你的库"
demo: "demos/11-directive.html"
demoTitle: "自定义指令实操"
digest: 用 v-focus、v-copy 等自定义指令封装 DOM 操作，用插件把组件和指令打包分发。这是进阶到"造轮子"的必经之路。
---

## 指令是什么

指令是带 `v-` 前缀的特殊属性，本质是**对 DOM 的底层操作封装**。内置的 `v-if`、`v-for`、`v-model` 都是指令。

当内置指令不够用时，可以自己造。什么时候需要自定义指令？

> **当逻辑需要直接操作 DOM，且不值得抽象成组件时。**

比如：自动聚焦输入框、点击复制、水波纹效果、图片懒加载、拖拽——这些都是 DOM 层面的操作。

## 注册一个自定义指令

全局注册：

```js
const app = createApp(App)

app.directive('focus', {
  mounted(el) {
    el.focus()   // 元素挂载到 DOM 时聚焦
  }
})
```

使用：

```html
<input v-focus>
```

局部注册（组件内）：

```js
const MyComponent = {
  directives: { focus: focusDirective },
  template: `<input v-focus>`
}
```

## 指令的生命周期钩子

指令对象可以定义多个钩子，对应元素的不同阶段：

```js
app.directive('myDir', {
  created(el, binding, vnode) {
    // 元素创建后，属性还未应用
  },
  beforeMount(el, binding, vnode) {
    // 挂载前
  },
  mounted(el, binding, vnode) {
    // ✅ 挂载后——最常用，元素已在 DOM 中
  },
  beforeUpdate(el, binding, vnode, prevVnode) {
    // 组件更新前
  },
  updated(el, binding, vnode, prevVnode) {
    // 组件更新后
  },
  beforeUnmount(el, binding, vnode) {
    // 卸载前
  },
  unmounted(el, binding, vnode) {
    // ✅ 卸载后——在这里清理资源
  }
})
```

最常用的是 `mounted`（初始化）和 `unmounted`（清理）。

## binding 参数详解

钩子函数第二个参数 `binding` 携带指令的所有信息：

```html
<div v-my-dir:arg.modifier="value"></div>
```

```js
mounted(el, binding) {
  binding.value      // "value" —— 表达式的值
  binding.oldValue   // 旧值（更新时才有）
  binding.arg        // "arg" —— 冒号后的参数
  binding.modifiers  // { modifier: true } —— 点号修饰符
  binding.instance   // 使用指令的组件实例
  binding.dir        // 指令定义对象
}
```

### 实战：v-color

```js
app.directive('color', {
  mounted(el, binding) {
    el.style.color = binding.value
  },
  updated(el, binding) {
    el.style.color = binding.value   // 值变了要更新
  }
})
```

```html
<p v-color="'red'">红字</p>
<p v-color="dynamicColor">动态颜色</p>
```

**mounted 和 updated 写同样的逻辑？** Vue 提供了函数简写形式，会自动在 mounted 和 updated 都调用：

```js
app.directive('color', (el, binding) => {
  el.style.color = binding.value
})
```

## 实战：v-copy 一键复制

```js
app.directive('copy', {
  mounted(el, binding) {
    el.addEventListener('click', async () => {
      const text = binding.value || el.textContent
      await navigator.clipboard.writeText(text)
      // 给个反馈
      const old = el.textContent
      el.textContent = '已复制!'
      setTimeout(() => { el.textContent = old }, 1500)
    })
  }
})
```

```html
<button v-copy="shareUrl">复制链接</button>
```

## 实战：v-lazy 图片懒加载

```js
app.directive('lazy', {
  mounted(el, binding) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        el.src = binding.value          // 进入视口才加载真实图片
        observer.unobserve(el)
      }
    })
    observer.observe(el)
    el._observer = observer   // 存起来，卸载时清理
  },
  unmounted(el) {
    el._observer?.disconnect()
  }
})
```

```html
<img v-lazy="imageUrl" placeholder="加载中...">
```

这个例子展示了**为什么要在 unmounted 里清理**——IntersectionObserver 不清理会一直占用资源。

## 实战：带参数的 v-tooltip

```js
app.directive('tooltip', {
  mounted(el, binding) {
    const tip = document.createElement('div')
    tip.className = 'tooltip'
    tip.textContent = binding.value        // 提示文字
    tip.dataset.position = binding.arg || 'top'   // 位置参数
    document.body.appendChild(tip)

    el._tooltip = tip
    el._show = () => { tip.style.display = 'block' }
    el._hide = () => { tip.style.display = 'none' }
    el.addEventListener('mouseenter', el._show)
    el.addEventListener('mouseleave', el._hide)
  },
  unmounted(el) {
    el.removeEventListener('mouseenter', el._show)
    el.removeEventListener('mouseleave', el._hide)
    el._tooltip?.remove()
  }
})
```

```html
<button v-tooltip.top="'保存文件'">保存</button>
```

## 指令 vs 组件

什么时候用指令，什么时候用组件？

| 场景 | 用什么 |
|---|---|
| 需要模板和复杂结构 | 组件 |
| 单一 DOM 操作（聚焦、复制） | 指令 |
| 需要在多个元素上复用 DOM 行为 | 指令 |
| 有独立的状态和生命周期 | 组件 |

**经验**：如果一段逻辑"寄生"在元素上，用指令；如果它"是一个东西"，用组件。

## 插件：打包分发

插件（plugin）是用来给 Vue 应用添加全局功能的机制。一个插件可以是：

- 一组全局组件；
- 一组全局指令；
- 一个 `app.config.globalProperties` 上的方法；
- 以上任意组合。

插件就是一个有 `install` 方法的对象：

```js
// my-plugin.js
export const MyPlugin = {
  install(app, options) {
    // 1. 注册全局组件
    app.component('MyButton', MyButton)

    // 2. 注册全局指令
    app.directive('focus', focusDirective)

    // 3. 添加全局方法
    app.config.globalProperties.$hello = () => '你好'
  }
}
```

使用：

```js
import { createApp } from 'vue'
import { MyPlugin } from './my-plugin'

const app = createApp(App)
app.use(MyPlugin, { color: 'blue' })   // 第二个参数传给 install
app.mount('#app')
```

`app.use()` 会自动调用插件的 `install` 方法，并保证同一个插件**只安装一次**。

### 实战：一个完整的插件

把前面的指令打包：

```js
const DomUtilsPlugin = {
  install(app, options = {}) {
    const prefix = options.prefix || ''

    app.directive(`${prefix}focus`, {
      mounted(el) { el.focus() }
    })

    app.directive(`${prefix}copy`, {
      mounted(el, binding) {
        el.addEventListener('click', () => {
          navigator.clipboard.writeText(binding.value || el.textContent)
        })
      }
    })
  }
}

app.use(DomUtilsPlugin, { prefix: 'v' })   // v-focus, v-copy
```

Element Plus、Vue Router、Pinia 都是以插件形式接入 Vue 的——理解了 `app.use`，你就理解了它们如何工作。

## 小结

- 自定义指令封装 DOM 操作，`app.directive('name', { mounted, unmounted, ... })`；
- `binding` 携带 `value`、`arg`、`modifiers` 等信息；
- 函数简写形式自动在 mounted/updated 调用；
- **在 unmounted 里清理定时器、事件监听、Observer**；
- 插件用 `install(app, options)` 打包全局组件/指令/方法，`app.use()` 安装。

右边的 Demo 展示了几个自定义指令的实际效果——聚焦、复制、颜色，点击就能体验。

> **衔接源码系列**：指令在编译产物里如何表示？渲染器如何调用指令钩子？见源码手记 05《编译器三步走》与 07《渲染器 patch 全流程》中的指令处理部分。
