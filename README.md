# Circle 设计

Circle 工作台与 circle-hub 控制台共用的设计规范、组件库和精选画面。主题叫“石墨”：深色优先，同样提供浅色；层次靠灰度，颜色有含义才出现；动效让界面活起来，减少动态效果时一切静止。

## 里面有什么

- **组件**：13 类、147 个，每个都有可交互的示例、规则、键盘与读屏说明和类名（`components/`）。
- **精选画面**：8 个完整的产品窗口（保留旧版 Hub 总览供对照，“会话总览”是提议），自动播放关键动画，旁边列出每一步用了哪种动效（`showcase/`）。
- **基础**：颜色（深浅两套取值与对比度）、文字、间距与圆角、层级与阴影、图标、动效、标志，以及“规范变化”（`pages/`）。
- **设定**：`tokens.json` 是颜色、字体、间距、圆角、阴影和尺寸的唯一来源；`foundation/` 是所有组件共用的底座（字体、主题、动效变量、运行时）。

## 本地查看

需要 Node 24 或更新版本（标记函数是 TypeScript，Node 24 直接运行），看展示站不需要安装依赖。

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

用无头浏览器在深色、浅色和 1280 / 960 / 375 三种宽度下打开每一页，报告脚本错误、缺图标和溢出，再用 `lib/audit.ts` 检查每一页（见下文的 `circle-design/audit`），有问题时以失败退出。已知的几处写在 `check.mjs` 的 `KNOWN` 里并写明原因；一处不再出现时也会失败，提醒把它删掉。`CH_TYPE_BASE=17px` 在另一个基准字号下检查（工作台的“文字大小”设置就是改它）。需要先 `npm ci` 装上 Playwright（或把 `CH_PLAYWRIGHT` 设为它的入口文件；`CH_CHROMIUM` 可指定浏览器）。

```bash
npm test
npm run typecheck
npm run test:browser
```

标记函数的测试和类型检查；`test:browser` 在 Chromium 里把 `lib/audit.ts` 的每条规则放到故意做坏的页面上验证，需要 Playwright 的 Chromium（`npx playwright install chromium`）。

## 给产品用的包

```bash
npm ci
npm run package
```

打出 `dist-pack/circle-design-<版本>.tgz`（目录里只留这一版），包里没有安装脚本。产品按固定版本从发布页安装，例如：

```bash
npm install https://github.com/circle-platforms/circle-design/releases/download/v0.1.16/circle-design-0.1.16.tgz --save-exact
```

| 入口 | 内容 |
| --- | --- |
| `circle-design/markup` | 标记运行时：`h()`、`toHtml()`、`raw()`、`cx()` |
| `circle-design/base` | 底座自己的类名（`BASE`：一行事实 `ch-meta`、一行操作 `ch-actions`、图标 `ch-i`、只给读屏的字 `ch-visually-hidden` 等）和区域色的类名（`AREA`）：产品从这里取，不自己写 |
| `circle-design/components/<id>` | 组件的标记函数和类名函数，目前有 `accordion`、`activity-feed`、`agent-tree`、`app-shell`、`avatar`、`background-tasks`、`badge`、`banner`、`breadcrumb`、`browser`、`bulk-bar`、`button`、`card`、`chart-parts`、`checkbox`、`client-mark`、`code-block`、`composer`、`confirm-dialog`、`context-meter`、`copy-button`、`count`、`data-table`、`date-range`、`description-list`、`dialog`、`diff`、`drawer`、`dropdown-menu`、`empty-state`、`error-state`、`evidence`、`file-changes`、`file-chip`、`file-icon`、`filter-chip`、`form`、`goal`、`icon-button`、`inspector`、`kbd`、`knowledge-row`、`link`、`list-row`、`live-indicator`、`logo`、`math`、`memory-item`、`mention-picker`、`meter`、`model-picker`、`overview-panel`、`page-header`、`pagination`、`permission-request`、`plan`、`plan-usage`、`popover`、`progress`、`question-card`、`radio`、`refusal`、`requirement-row`、`response`、`search-field`、`secret-field`、`section`、`segmented`、`select`、`session-row`、`share-panel`、`sidebar`、`slash-menu`、`source-block`、`spinner`、`split-pane`、`stat`、`stepper`、`streaming`、`switch`、`sync-conflict`、`tabs`、`tag`、`tech-details`、`terminal`、`text-field`、`thinking`、`time`、`timeline`、`toast`、`toggle-button`、`tool-call`、`tool-group`、`toolbar`、`tooltip`、`tree-view`、`user-message`、`version-history`、`waiting`、`workbench-shell`（99 个） |
| `circle-design/console-css` | 控制台的样式，导出成 JavaScript 字符串（控制台不从磁盘读样式表） |
| `circle-design/page-css`、`circle-design/page.css` | 单独打开的一页（证书警告页、导出的文件、登录回调页）写进自己里面的样式：设定、底座和 `products/page.json` 里的几个组件 |
| `circle-design/console.css`、`circle-design/workbench.css` | 两个产品各自的样式，组件按 `products/console.json`、`products/workbench.json` 取；工作台的样式开头是它的元素默认样式（`reset` 层），然后是设定、底座和组件（`design` 层），最后是组件给第三方部件（Monaco、xterm）的样子，不在层里；工作台先写 `@layer reset, design;` 再引入它，自己的规则不在层里 |
| `circle-design/icons` | Lucide 图标，按名字导出（`ArrowRight` 这样的写法） |
| `circle-design/fonts.css`、`circle-design/fonts/*` | IBM Plex Sans、IBM Plex Sans SC、IBM Plex Mono 的字体文件（IBM 按字符范围分好的 .woff2，400、500、600 三个字重）和引用它们的 @font-face，地址相对于 fonts.css |
| `circle-design/code-fonts.css` | 可以换的代码字体（JetBrains Mono、Geist Mono、Source Code Pro）的 @font-face，和根元素上 `data-code-font` 对应的 `--font-mono`；清单在 `tokens.json` 的 `type.codeFonts`。给有这项设置的产品（工作台）用 |
| `circle-design/tex`、`circle-design/math.css` | 公式：`texToMathml(tex, { display })` 把 TeX 写成 MathML（读不懂时返回 null），样式和 IBM Plex Math 字体在 `math.css`；Temml 已经带在包里，产品不用另装 |
| `circle-design/fonts-index` | 每个字体文件的字体、字重、字符范围、大小和 SHA-256，以及写 @font-face 的函数：产品把文件放在自己的地址下时用 |
| `circle-design/tokens.json` | 设定 |
| `circle-design/conformance.json` | 页面要用什么画：每个产品能用的组件类名（取自各组件的样式、标记函数和脚本，逐个列出）、各组件都能用的类名（含底座的）、第三方部件（Monaco、xterm）的类名和前缀、组件有意的裁剪（如折叠的代码块）、设定里的颜色（浅色和深色成对）、圆角和字体，以及每个产品的样式表里写的 color-mix() 颜色（`colorExpressions`） |
| `circle-design/audit` | `auditPage(options)`：在页面里按 `conformance.json` 检查溢出、文字超出自己的框、截断没有省略号、控件互相压住、浮层离开打开它的按钮或跑出窗口、类名不是组件库的、裸的原生控件，返回违规和设定差异：颜色、圆角和字体既不是设定值，也不是组件库样式表用 color-mix() 从设定混出的颜色（在元素自己所在的地方解析）。透明的字和底不算颜色，开始检查时先走完会自己结束的动画。选项 `tokens` 取 `'report'`（默认，设定差异只报告）或 `'fail'`（设定差异算违规，给页面已经干净的产品）；`finishAnimations()`：先走完会自己结束的动画。两个函数都只用自己函数体里的东西，可以直接交给 Playwright 的 `page.evaluate` |

## 发布

**版本号。** 1.0.0 之前，凡是使用方要跟着改的变化都升小版本（0.2.0、0.3.0……）：标记函数的输出、类名、样式要求的 DOM 结构、导出，删掉使用方的标记还在用的规则，产品会设置或读取的自定义属性的含义或取值。补丁号只给不需要使用方改动的修复和增补。

1. 本机：`npm test`、`npm run typecheck`、`node lint.mjs`、`node check.mjs` 都通过。
2. 本机产品检查。circle 和 hub 的 `main` 都已经用组件库（circle 是工作台，hub 是控制台），两个都检查 `origin/main`。一个产品跑一次，机器要空闲（hub 有一组对时间敏感的用例，负载高时会失败）：

   ```bash
   node downstream.mjs --hub <circle-hub 检出> --ref origin/main --full
   node downstream.mjs --circle <circle 检出> --ref origin/main --full
   ```

   先改好第 3 步的版本号再跑，最后一行里的版本才对。

   它打出这次要发布的包，装进两个产品在该分支上的临时工作目录，跑类型检查、单元测试、控制台测试、文档检查和工作台构建；`--full` 再跑 hub 的全部单元测试和工作台的界面测试。产品的清单和锁文件不动，什么都不提交。某个产品在该分支上没有依赖组件库，就记为“跳过”，不算通过。两次的最后一行“产品检查：……”合成一行放进发布说明。
3. 改 `package.json` 的版本号，提交，推送 `main`。
4. 打附注标签，标签说明就是发布说明：每条改动分“控制台”“工作台”写清使用方要做什么，最后放第 2 步的“产品检查：……”一行。然后推送标签：

   ```bash
   git tag -a v0.2.0 -F notes.md
   git push origin v0.2.0
   ```

5. `.github/workflows/release.yml` 在这个提交上把全部检查再跑一遍，都通过后才打包、建 GitHub 发布、挂上发布包，并在说明末尾写上发布包的 SHA-256。标签和版本号对不上、不是附注标签、说明里没有“产品检查：”一行或这一行写着失败，都不发布。不在本机建发布。

每次推送和拉取请求也跑同样的检查（`.github/workflows/check.yml`）。其中产品检查取两个产品的 `main`，circle 和 hub 的都检查到。

**没有发布的两个标签。** `v0.10.0` 和 `v0.18.0` 打了标签、推送了，但发布流程没有通过，GitHub 上没有这两个发布：`v0.10.0` 的说明里“产品检查：”一行写到了“失败”（说的是第一次跑时的情况）；`v0.18.0` 的展示站检查在 375 像素宽的深色下查出 3 处溢出。改好后分别以 0.10.1、0.18.1 发布。已推送的标签不改、不删，要修正就发新的补丁号。

## 目录

| 位置 | 内容 |
| --- | --- |
| `components/<id>/` | `meta.json`、`demo.html`、`card.html`、`style.css`、`script.js`、产品调用的 `markup.ts` 和它的示例 `demos.ts`，给第三方部件的 `skin.css`，以及只给展示站用的 `demo.css`、`demo.js` |
| `products/` | 每个产品用到的组件清单，打包时按它取样式 |
| `test/` | 标记函数的测试 |
| `showcase/` | 精选画面：窗口、步骤脚本和各自的样式；写法见 `showcase/SCENES.md` |
| `pages/` | 基础说明页 |
| `foundation/` | 底座：`vars.css`（设定）、`elements.css`（全局元素，工作台不用）、`workbench-elements.css`（工作台的元素默认样式，只给工作台）、`base.css`（共用小部件）、`base.js` |
| `gallery/` | 展示站外壳 |
| `lib/` | 渲染：设定生成、图标、页面 |
| `vendor/lucide/` | 图标表（Lucide，ISC） |

写新组件前先读 `CONVENTIONS.md`。

## 参与

怎么提问题、改代码、提拉取请求见 [CONTRIBUTING.md](CONTRIBUTING.md)（英文，与 circle、circle-hub 同一格式），安全问题见 [SECURITY.md](SECURITY.md)，编程助手先读 [AGENTS.md](AGENTS.md)。展示站由 `.github/workflows/pages.yml` 发布到 <https://circle-platforms.github.io/circle-design/>（仓库设置里把 Pages 的来源设为 GitHub Actions 后才部署）。

## 来源与授权

- 代码按 Apache-2.0 授权，见 `LICENSE` 与 `NOTICE`。
- 文字规范源自 circle-hub 仓库原来的 `docs/design/circle-design-system`（CC BY 4.0，署名 Circle Hub 与 qingshanfeihu；2026-12-09 起两个产品不再各存一份，规范只在这里）；本仓库“规范变化”一页列出了相对它的全部改动，“用语”一页是它的“文字”一节。
- 图标来自 Lucide（ISC），许可见 `vendor/lucide/LICENSE`，包里随图标附 `dist/LUCIDE-LICENSE`。
- Circle 与 circle-hub 的名称和标志是商标，不在授权范围内。
