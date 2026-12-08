# Circle 设计

Circle 工作台与 circle-hub 控制台共用的设计规范、组件库和精选画面。主题叫“石墨”：深色优先，同样提供浅色；层次靠灰度，颜色有含义才出现；动效让界面活起来，减少动态效果时一切静止。

## 里面有什么

- **组件**：13 类、145 个，每个都有可交互的示例、规则、键盘与读屏说明和类名（`components/`）。
- **精选画面**：6 个完整的产品窗口，自动播放关键动画，旁边列出每一步用了哪种动效（`showcase/`）。
- **基础**：颜色（深浅两套取值与对比度）、文字、间距与圆角、层级与阴影、图标、动效、标志，以及“规范变化”（`pages/`）。
- **设定**：`tokens.json` 是颜色、字体、间距、圆角、阴影和尺寸的唯一来源；`foundation/` 是所有组件共用的底座（字体、主题、动效变量、运行时）。

## 本地查看

需要 Node 22 或更新版本，不需要安装依赖。

```bash
node serve.mjs 8791
```

打开 http://127.0.0.1:8791 。改了文件刷新即可看到；改了 `lib/` 要重启。

```bash
node build.mjs
```

生成纯静态的 `site/`，直接打开 `site/index.html` 也能看。

## 检查

```bash
node lint.mjs
```

逐个组件检查类名归属、设定名、图标、用词和脚本语法。

```bash
node check.mjs
```

用无头浏览器在深色、浅色和 1280 / 960 / 375 三种宽度下打开每一页，报告脚本错误、缺图标和溢出。需要 Playwright（`npm i -D playwright`，或把 `CH_PLAYWRIGHT` 设为它的入口文件；`CH_CHROMIUM` 可指定浏览器）。

## 目录

| 位置 | 内容 |
| --- | --- |
| `components/<id>/` | `meta.json`、`demo.html`、`card.html`、`style.css`、`script.js`，以及只给展示站用的 `demo.css`、`demo.js` |
| `showcase/` | 精选画面：窗口、步骤脚本和各自的样式；写法见 `showcase/SCENES.md` |
| `pages/` | 基础说明页 |
| `foundation/` | 底座：`base.css`、`base.js` |
| `gallery/` | 展示站外壳 |
| `lib/` | 渲染：设定生成、图标、页面 |
| `vendor/lucide/` | 图标表（Lucide，ISC） |

写新组件前先读 `CONVENTIONS.md`。

## 来源与授权

- 设计规范源自 circle-hub 仓库的 `docs/design/circle-design-system`（CC BY 4.0，署名 Circle 与 qingshanfeihu）；本仓库“规范变化”一页列出了相对它的全部改动。
- 图标来自 Lucide（ISC），许可见 `vendor/lucide/LICENSE`。
- Circle 与 circle-hub 的标志不在授权范围内。
