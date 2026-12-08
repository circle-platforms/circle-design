# 精选画面（showcase）怎么写

一个画面 = 一个完整的产品窗口 + 一串步骤。参考已经做好的 `show-share`（三个文件都读一遍）。

## 文件

- `showcase/<id>.html`：窗口和初始画面。外层 `<div class="g-window" data-fit data-w="1240">`（控制台用 1240，保证三栏都在；工作台用 1180），里面 `g-window-bar`（浏览器用 `g-window-url`，桌面应用用 `g-window-title`），然后 `<div class="g-window-body" data-scene>`（可加 `data-h="620|680|720"`），里面放真实组件拼出的画面。应用铺满用 `.g-scene-app`。模板 `{{i 图标}}`、`{{logo hub 22}}` 可用。
- `showcase/<id>.js`：第一行 `/* icons: … */` 声明脚本里用到的图标；`CH.ready(() => G.scene(document.querySelector('[data-show]'), steps))`。
- `showcase/<id>.css`：只属于这个画面的摆放样式，类名 `g-<缩写>-…`。不要改 `showcase.css`、`showcase.js` 和组件文件夹。

## 步骤

```js
{ label: '一句话说清这一步发生了什么、用了什么动效', motion: ['swap', 'count'], hold: 1600,
  run: (c) => { … }, settle: (c) => { … } }
```

- `label` 会显示在右边的步骤表里；`motion` 用动效编号（rise pop swap fade out glide slide expand reorder press count grow line flash blip draw twinkle pulse sheen caret progress sweep beam ring orbit drape floor），会显示成中文小标签。
- `hold` 是这一步之后停多久再走下一步（毫秒）。整段控制在 20–30 秒，最后自动从头再来。
- `run(c)`：`c.$` / `c.$$` 在画面里找元素；`c.point(选择器或元素)` 让演示指针走过去；`c.press()` 按下；`c.hideCursor()`；`c.later(毫秒, fn)` 延时（跳步时会被取消）。
- 跳到某一步时，前面的步骤会在“减少动效”下瞬间重放，所以 `run` 里只用组件自己的接口（`CH.swap`、`CH.roll`、`CH.setStatus`、`CH.preflight`、`CH.twinkle`、`CH.reveal` 等）或改类名、属性，结果都能瞬间到位。用了 `c.later` 的步骤要写 `settle(c)`，把延时里要做的事直接做完。
- 对话框、消息提示画在窗口里：`<div class="g-scene-scrim">` + `<div class="g-scene-modal">`（里面放 `.ch-dialog`，非 dialog 元素即可静态显示），消息放进 `<div class="g-scene-toasts">`。

## 质量

- 用真实组件的类名和结构（照各组件 demo.html 写），不另造样式；数据中性（张三、李四、接口规范 › 认证…），不出现真实地址和人名。
- 每一步只让一两处在动，眼睛跟得上；一个画面里至少有一个“主角时刻”（结果、完成、交付）。
- 深色、浅色都要好看；`node check.mjs <id>` 0 处问题；在浏览器里从头播一遍、点几步跳一遍。
