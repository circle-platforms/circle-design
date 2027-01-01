# Circle 组件库 · 写组件的约定

适用于 `components/<id>/` 下的每个组件。底座（`foundation/`）、展示站（`gallery/`、`lib/`）和 `catalog.json` 只由总负责人改；需要改底座时，在交付说明里写清楚要什么、为什么。

参考组件（质量标准，先读它们）：`button`、`icon-button`、`tooltip`、`segmented`、`badge`、`tool-call`。

## 文件

| 文件 | 必需 | 内容 |
| --- | --- | --- |
| `meta.json` | 是 | `name` `en` `group` `products`（`w` 工作台、`c` 控制台，如 `"wc"`）`summary` `motion`（动效编号数组）`classes`（本组件拥有的块类名）`rules` `a11y` `states`（`[["状态","说明"],…]`） |
| `demo.html` | 是 | 若干 `<demo>` 段，每段一个舞台 |
| `style.css` | 是 | 组件样式，只定义自己 `classes` 里的块及其 `-部件` `--变体`，状态用 `is-*` / `has-*` 或属性 |
| `skin.css` | 否 | 产品放进这个组件的第三方部件（Monaco、xterm）的样子。这些部件自己的样式不在层里，所以这一份也不进 `design` 层，打包时接在 `workbench.css` 的最后；每个选择器从本组件的类开始，别的类只能是 `lib/conformance.mjs` 第三方名单里列出的那几个；只写普通规则 |
| `script.js` | 否 | 产品里真要用的行为（键盘、开合、状态更新） |
| `card.html` | 建议 | 目录卡片里的小预览，约 260×130 内放得下 |
| `demo.css` | 否 | 只为摆放示例用的样式，类名一律 `g-<id>-…` |
| `demo.js` | 否 | 只为演示用的行为（定时模拟、假数据、重播） |
| `markup.ts` | 否 | 产品调用的标记函数：参数进、`h()` 搭出的标记树出，可擦除的 TypeScript（Node 24 直接运行）。文字一律由调用方传入，文件里不写中文；不写 `style`、事件属性和 `<script>`（`h()` 会拒绝）。类名另给一个函数（如 `badgeClass()`），给自己写元素的产品用 |
| `demos.ts` | 否 | 用 `markup.ts` 写的示例：`export const cases = { 名: () => 标记 }`，在 `demo.html` 里用 `{{case 组件/名}}` 放进舞台，测试也用它们 |

`<demo>` 的属性：`title` 标题；`note` 一句说明；`layout` 取 `row`（默认，居中横排）、`stack`（竖排，最宽 640）、`center`（居中）、`fill`（铺满）；`surface` 取 `0` `1`（默认）`2` `3`，选组件平时所在的底色；`height` 最小高度（像素）；`pad="none"` 去内边距；`grid="none"` 去点阵；`replay` 显示重播按钮（`meta.motion` 非空时自动显示）。`<demo>` 不能嵌套。

模板：`{{i 图标名 尺寸 额外类}}` 内联 Lucide 图标（默认 16）；`{{logo hub 22}}`、`{{logo circle 40 working}}` 产品的标志（circle、hub、packs、doc）、尺寸和状态。脚本里用 `CH.icon('名', 14, '类')`，并在脚本里写一行 `/* icons: 名1 名2 */` 声明。

展示站的排版帮手（只在示例里用）：`g-grid`（自适应网格，`--g-min` 调最小列宽）、`g-ex` + `g-ex-label`（一个示例加下方等宽小标签）、`g-row`、`g-col`、`g-note`、`g-sep`、`g-zoom-75/60/50`。

## 类名

- 块 `ch-<名>`，部件 `ch-<名>-<部件>`，变体 `ch-<名>--<变体>`；状态用 `aria-*`、`data-state`、`is-*`。
- 每个组件只定义自己 `meta.classes` 里的块。别的组件的类只拿来组合，不改它的样子。
- 下表是全部组件的块名，组合别的组件时照这里写（还没做好的组件，它的负责人会按这个名字做）。

| 组件 | 块 | 组件 | 块 | 组件 | 块 |
| --- | --- | --- | --- | --- | --- |
| button | ch-btn | icon-button | ch-icon-btn | button-group | ch-btngroup |
| copy-button | ch-copy | link | ch-link | kbd | ch-kbd |
| toggle-button | ch-toggle | text-field | ch-field、ch-input | textarea | ch-textarea |
| search-field | ch-search | number-field | ch-number | select | ch-select |
| combobox | ch-combo | tag-input | ch-people | checkbox | ch-check |
| radio | ch-radio | switch | ch-switch | segmented | ch-seg |
| filter-chip | ch-chip | slider | ch-slider | date-range | ch-daterange |
| file-drop | ch-drop | secret-field | ch-secret | path-picker | ch-pathpick |
| form | ch-form | sidebar | ch-nav | breadcrumb | ch-crumbs |
| tabs | ch-tabs | pagination | ch-pager | stepper | ch-steps |
| command-palette | ch-cmdk | tree-view | ch-tree | toc | ch-toc |
| page-header | ch-page-head | badge | ch-badge、ch-status | count | ch-count |
| tag | ch-tag | avatar | ch-avatar、ch-avatars | client-mark | ch-client |
| list-row | ch-list、ch-row | data-table | ch-table | description-list | ch-kv |
| stat | ch-stat、ch-stats | meter | ch-meter | progress | ch-progress |
| timeline | ch-timeline | activity-feed | ch-feed | code-block | ch-code |
| diff | ch-diff | source-block | ch-source | citation | ch-cite |
| file-chip | ch-file | tech-details | ch-tech | time | ch-when |
| hover-card | ch-hovercard | accordion | ch-accordion | json-view | ch-json |
| toast | ch-toast、ch-toasts | banner | ch-banner | empty-state | ch-empty |
| error-state | ch-error | skeleton | ch-skel | spinner | ch-spinner |
| live-indicator | ch-live | waiting | ch-wait | confirm-dialog | ch-confirm |
| dialog | ch-dialog | drawer | ch-drawer | tooltip | ch-tooltip、ch-toggletip |
| popover | ch-popover | dropdown-menu | ch-menu | context-menu | ch-ctxmenu |
| inspector | ch-inspector | app-shell | ch-app | workbench-shell | ch-wb |
| toolbar | ch-toolbar | bulk-bar | ch-bulkbar | split-pane | ch-split |
| card | ch-card、ch-tiles | | | | |
| section | ch-section | user-message | ch-msg | response | ch-reply |
| streaming | ch-stream | thinking | ch-think | tool-call | ch-toolcall、ch-toolcalls |
| tool-group | ch-toolgroup | plan | ch-plan | goal | ch-goal |
| permission-request | ch-request | question-card | ch-ask | composer | ch-composer |
| overview-panel | ch-overview | background-tasks | ch-jobs | context-meter | ch-ctx |
| plan-usage | ch-usage | math | ch-math | | |
| model-picker | ch-model | slash-menu | ch-slash | mention-picker | ch-mention |
| agent-tree | ch-agents | session-row | ch-session | linked-session | ch-linked |
| terminal | ch-term | file-changes | ch-changes | session-timeline | ch-swim |
| event-strip | ch-strip | check-summary | ch-checks | requirement-row | ch-req |
| evidence | ch-evidence | refusal | ch-refusal | delivery-summary | ch-delivery |
| results-matrix | ch-matrix | run-header | ch-run | trace | ch-trace |
| call-row | ch-call | item-row | ch-item | knowledge-row | ch-entry |
| workflow-card | ch-flow | version-history | ch-versions | share-panel | ch-share |
| environment-card | ch-env | system-row | ch-system | credential-row | ch-cred |
| member-row | ch-member | client-row | ch-clientrow | audit-row | ch-audit |
| memory-item | ch-memory | sync-conflict | ch-conflict | bar-chart | ch-bars |
| stacked-bar | ch-stack | line-chart | ch-lines | sparkline | ch-spark |
| bar-list | ch-barlist | parts-bar | ch-parts | heatmap | ch-heat |
| histogram | ch-histo | chart-parts | ch-figure、ch-legend、ch-charttip | logo | （底座 ch-mark）ch-brand |
| illustration | ch-illo | file-icon | ch-filetype | browser | ch-browser |

## 底座里已有的东西（直接用，不要再造）

- 设定：所有颜色 `--surface-*` `--text-*` `--line-*` `--status-*` `--area-*` `--chart-*` `--brand-*` `--focus-ring` `--scrim`；间距 `--space-1…10`；圆角 `--radius-2xs/xs/sm/md/lg/panel/xl/2xl/pill`（2 / 4 / 6 / 8 / 10 / 12 / 14 / 16 / 999 像素）；阴影 `--shadow-popover` `--shadow-dialog`；尺寸 `--control-height`(34) `--control-height-sm`(30) `--control-height-xs`(26) `--row-height`(44) `--nav-width` `--inspector-width` `--pane-padding`。
- 字体（所有者 2026-12-08：中英文统一用无衬线字体；2026-12-09：IBM Plex Sans、IBM Plex Sans SC、IBM Plex Mono，文件随包发布）：`font: var(--t-body)`，可用 `--t-page-title` `--t-panel-title` `--t-section-title` `--t-body` `--t-body-strong` `--t-small` `--t-caption` `--t-label`（配 `letter-spacing: var(--t-label-ls)`）`--t-stat-value` `--t-num`（表格数字列、刻度）`--t-num-small`（计数、时间、快捷键）——都是无衬线字体，数字全局等宽对齐。说明行、字段的提示和出错、图例、悬停提示这类辅助文字用 `--t-note`，表头和分区标签用 `--t-head`：默认就是 caption 和 label，产品的根元素写 `data-notes="small"` 时大一级（13 像素，控制台这样写）。`--t-code` `--t-code-small` 与 `--font-mono` 只用于代码块、终端输出、差异和结构化数据；工作台可以让人换代码字体（`code-fonts.css`，根元素写 `data-code-font`），所以等宽字体一律写 `var(--font-mono)`，不写字体名。
- 动效（2026-12-08 起按新标准，目标不比 affectUI 差）：`--dur-fast` 120、`--dur-base` 200、`--dur-slow` 320、`--dur-emph` 420、`--dur-count` 900、`--dur-grow` 640、`--dur-flash` 1200、`--dur-sheen` `--dur-pulse` `--dur-caret` `--dur-spin` `--dur-progress` `--dur-mark` `--dur-beam` `--dur-ring` `--dur-drape`；`--ease-standard` `--ease-enter` `--ease-exit` `--ease-pop`（弹性越过再回）`--ease-glide`（滑移）；`--rise` 8px（带 `--rise-blur` 2px 的由虚到实）、`--pop-scale` .96、`--swap-blur` 6px、`--stagger` 40ms。关键帧：`ch-rise` `ch-pop` `ch-swap-in` `ch-swap-out` `ch-grow-y` `ch-grow-x` `ch-drawline` `ch-beam` `ch-fade` `ch-out` `ch-flash` `ch-sheen` `ch-pulse` `ch-blip` `ch-draw` `ch-caret` `ch-spin` `ch-ring` `ch-indeterminate`。现成的类：`.ch-m-rise`（配 `--i` 错开）`.ch-m-pop` `.ch-m-swap`（模糊交叉切换）`.ch-m-emph`（画面主角出场）`.ch-m-grow-y` / `.ch-m-grow-x`（柱子、条第一次出现时生长，配 `--i` 错开）`.ch-m-drawline`（SVG 线条从头画出，路径加 `pathLength="1"`）`.ch-m-fade` `.ch-m-flash` `.ch-m-stagger`（最多 10 个）`.ch-m-sheen` `.ch-m-pulse` `.ch-m-blip` `.ch-m-draw` `.ch-spinning`；品牌渐变 `--brand-gradient`、渐变字 `.ch-gradtext`（珠光油墨：一小段光谱在字里缓缓漂移，偶尔一道高光；加 `.is-sweep` 第一次看到时颜色从左往右扫进来）；数字滚动 `CH.countUp(元素, 目标值, {from, format})` 或直接写 `data-count-to="1284"`（第一次看到时滚到目标值）；`CH.inView(元素, fn)`；`CH.dur('dur-slow')`。
- 减少动态效果（无障碍，仍然保留）：时长变量自动归零，组件里**不要**再写 `prefers-reduced-motion` 判断；只有“高亮”保留颜色淡出。脚本里的动效先问 `CH.motionOK()`；`CH.countUp` 已自带判断。
- 小部件：`.ch-i`（图标）`.ch-dot` 与 `--pass/--fail/--warn/--info/--pending`、`.ch-float`（所有浮层的底：surface-3、浮层阴影、10px 圆角，带 popover 时自带弹出/收起动画）、`.ch-time`（等宽小字时间）、`.ch-contents`（产品为了 id 或脚本的数据要的一层，自己不占框，孩子按父元素排）、`.ch-unknown`（读不到的值写的“未知”：次要文字色、600）、`.ch-nowrap`（表格外面一行写完的数和单位、计数、版本名）、`.ch-failed`（报告失败的字，例如命令的错误输出：失败色）、`.ch-flow`（写在产品的 body 上：产品自己没有类名的列表和二级、三级标题照正文的间距排，只在全局元素规则里）、`.ch-mono`、`.ch-num`、`.ch-visually-hidden`、`.ch-mark`（产品的标志，由 `mark(产品, 尺寸, 状态)` 写出，状态是 `.is-idle/working/waiting/done/failed`）、区域类 `area-knowledge/workflow/task/alert`（提供 `--area` 与 `--area-chart`）。
- 运行时 `CH`：`CH.init(选择器, fn)` 每个元素只初始化一次（动态插入后调 `CH.scan(容器)`）；`CH.icon()`；`CH.announce(文字)` 读屏播报；`CH.vars()` 把 `data-vars="--v:40%;--n:3"` 写进样式（HTML 里不许有 style 属性）；`CH.replay(元素)` 与 `ch:replay` 事件（从舞台向上冒泡一次，并逐个发给舞台里的每个元素，所以演示脚本在自己的元素上监听即可）；演示用的 data- 属性带上组件名前缀，例如 `data-g-<id>-…`；`CH.place(锚点或{x,y}, 浮层, {placement})` 在不支持锚点定位或要在指针处打开时定位；`CH.showPopover(浮层, 触发元素)`；`CH.fmt.num/bytes/time/full/dur`；`CH.setStatus(标签, tone, 文字)`；分段选择发 `ch-change`（`detail.value`）。
- 浮层用原生：菜单、弹出层、提示用 `popover`（`auto` / `hint` / `manual`）加 `commandfor` + `command="toggle-popover"`（底座已补上不支持的浏览器）；锚定用 `position-area` + `position-try-fallbacks`，`inset: auto`；对话框用 `<dialog>` + `command="show-modal"`、`closedby`；展开收起用 `details` + `::details-content` 加 `interpolate-size`（参考 tool-call）。悬停提示一律 `popover="hint"` + `interestfor` + `.ch-tooltip`。

## 必须遵守

1. 只用设定名，不写死颜色、时长、字号；字重只用 400 / 500 / 600。确实要写像素字号时写成 `calc(13px + var(--type-shift))`，让它跟着基准字号走（lint 会查）。
2. HTML 里不写 `style` 属性。每个元素各自的数值用 `data-vars`，或 SVG 的几何属性。
3. 层次靠灰度不靠边框；页面里的块不加阴影，只有浮层有阴影。卡片套卡片是头号问题。
4. 状态色只表示状态，并且永远配文字（和图标）。品牌色与品牌渐变可以用在“正在工作”“模型生成的内容”“画面的主角”上（标志、输入区的色环、渐变字、色绸背景、光底），用得准而不滥。
5. 动效要让界面活起来，效果不比 affectUI 差：出现由虚到实地浮上来，浮层弹性弹出，选中滑移，数字滚到新值，图表第一次出现时生长、画线，内容替换走模糊交叉，进行中有扫光、脉冲、流光。每个组件挑一个最能说明它的动效做到精致，其余克制。旧规范里“位移不超过 4–6 像素、缩放不超过 1.5%、数字不滚动、图表不生长、只有一个装饰性动效、不用渐变”这些限制已取消。
6. 文字照基础里的“用语”一页（`pages/wording.html`）：主流说法、不用“你/他”、“等待××中 / 正在××”、中英文与数字之间留空格、数字与单位之间留空格、路径用“ › ”、时间“今天 10:24 / 昨天 / 10-30”、千位分隔、不出现哈希与内部编号（放进技术详情）。空状态不写“暂无数据”。出错写明怎么处理，不道歉。
7. 示例数据用中性的：张三、李四、王五、赵六；“接口规范 › 认证”“错误码对照表.xlsx · 第 12–14 行”；客户端 Circle 1.22.0、Claude Code、Cursor、Google Antigravity、“客户端”；产品手册 apv 10.5。不用真实成员名、真实用例编号和地址。
8. 键盘：所有可交互元素能用 Tab 到达，焦点环 2px `--focus-ring`；列表 ↑↓、Enter 打开、Esc 关闭；复合控件只占一个 Tab 位（见 segmented）。
9. 每个组件在两套主题下都要好看：石墨深色是主题，浅色同等对待。
10. 不用“呆”的元素（所有者 2026-12-08 原话）：视图切换、展开收起、次要入口都要是设计过的控件——标题行右侧的分段图标切换、带箭头的展开行、带图标的按钮，切换时原地有动效；不要用孤零零的蓝色文字链接或浏览器默认的 details 摘要文字。

## 一屏内的主次

- 一张卡回答一个问题，整屏优先展示当前能处理的事。请求有回应、条目交付和要求有结论是三件事，分别更新。读不到的结果写“未知”，不补零。
- 总览左侧按最早期限列出等待回应的请求，同一次运行的请求合在一行。没有请求时先列未决要求，再看进行中的任务。右侧汇总条目，图表与下方列表用同一批任务、同一时段。窄屏先读待办，再读数字。详见 [Hub 实时总览](showcase/show-focus.html)。
- 工作台保留新会话的输入位置。下面只列能处理请求的会话，标题数请求，列表一行一个会话。点开原会话再决定，列表不重复命令、问题原文或批准按钮。会话页的状态筛选数会话，操作入口保持原位。
- 强调色表示状态。请求用注意色，交付图用单一系列色，只有确实表示是否通过时才用通过色。查看请求与处理请求的入口按产品权限区分。

## 做完一个组件要检查

1. `node lint.mjs <id>`（PATH 里加 `~/.local/node-v24.21.0/bin`），0 个错误，提醒逐条处理或说明。
2. 在浏览器打开 `http://localhost:8791/<id>.html`：深色、浅色各看一遍；1280 与 960 宽度下没有横向溢出；窄屏按钮（375）下不坏；控制台没有报错；每个交互点一遍；“减少动效”打开后只剩状态变化。
3. 目录卡片（`http://localhost:8791/#<分组>`）里的小预览放得下、好看。
