# dsh-desktop-acrylic

**中文** · [English](README.en.md)

Tokyo Night themes for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH) Desktop —
两套主题（暗色 / 亮色）、磨砂面板、等宽字体选择。

两套皮肤都是**注册进内置主题运行时的真实主题**（`ctx.theme.register`），因此切换主题就是切换
运行时偏好本身，不依赖属性开关或事后 CSS 覆盖。

> **DSH Desktop 测试版下载**：[deepseek-harness 讨论区](https://github.com/deepseek-ai/deepseek-harness/discussions/7667?sort=new#discussioncomment-18598677)。

> 若你在论文、报告或其它项目中使用本项目，请引用它 —— 引用模板见[引用与许可](#引用与许可)，
> 仓库根目录也提供了机器可读的 [`CITATION.cff`](CITATION.cff)（GitHub 会据此显示 "Cite this repository"）。

## 效果预览

**暗色** —— 欢迎页：

![Tokyo Night 暗色主题（欢迎页）](snapdark.png)

**亮色** —— 欢迎页：

![Tokyo Night 亮色主题（欢迎页）](snaplight.png)

**设置窗口** —— 磨砂面板与背景遮罩模糊（暗色；可见「Tokyo Night 主题」设置行与 `masks 1` 诊断）：

![设置窗口：磨砂面板 + 背景遮罩模糊](setting.png)

---

## 能力一览

| 能力                          | 实现方式                                                                                                                        | 参数                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 主题：Tokyo Night 暗色 / 亮色 | 皮肤 token（静态色阶 + 别名色阶 + 组件专属 + 语法高亮），两套各 438 个 token                                                    | 暗色底`#1a1b26`；亮色底偏白（`#e7e8ee` → `#eff1f6` 一族） |
| 图标随主题变色                | 桌面端用`currentColor` 绘制图标且没有图标专属 token，因此图标自动跟随 `--dsw-alias-label-*` / `--dsw-alias-brand-primary` | 无需额外配置                                                     |
| 画布透明度                    | 背景族 token 带 alpha，**按可读性求解**（见下）                                                                                 | 暗色`0.73`；亮色 `0.30`（均为白底合成后 ≥ 4.5:1）              |
| 材质底层                      | 用主题自身的蓝/紫/青做的柔和色场，固定在最底层并预模糊                                                                          | 强度 暗 30% / 亮 24%，`blur(28px)`                             |
| 弹出菜单 / 下拉 / 浮层        | 皮肤下发`--dsw-menu-backdrop-filter`，由桌面端自带材质通路渲染                                                                | `blur(24px) saturate(1.15)`                                    |
| 对话框（设置窗口等）          | 磨砂面板：定位元素走 `isolation` + 绝对定位 `::before`；**静态元素**（设置窗口常见）改把模糊直接加在元素上，但先排除含 `position: fixed` 后代的对话框 | 底色`rgba(…, 0.75)`（25% 透明）+ `blur(30px)`               |
| 对话框背景遮罩                | 弹窗背后压暗页面的遮罩挂 `backdrop-filter`，透出磨砂主界面；原生 `<dialog>` 走 `::backdrop`；`prefers-reduced-transparency` 时随模糊层一并停用 | `blur(12px) saturate(1.1)`（`--dwa-mask-blur`）             |
| 工作区主侧栏                  | 布局列与 Windows 标题栏带都不再自涂底色，整窗只剩 `frame` 一层底（`buildColumnCss`，见「踩过的坑」第 11 条「一列一层」）；两套色板一致，颗粒纹理机制保留未启用（`FROST_SELECTORS` 为空） | 颗粒 暗色 6% / 亮色 14%（需要时把选择器加回）                   |
| 卡片与表格（genui）           | 把卡片库自带的`--tv-*` 调色板桥接到我们的别名 token                                                                           | 249 条桥接，覆盖卡片库引用的**全部** `--tv-color-*` 名称                  |
| 原生控件                      | `color-scheme` 随主题切换                                                                                                     | 滚动条、复选框等原生部件一并跟随                                 |
| 字体                          | 两个可搜索下拉（界面字体 / 代码字体），列出**本机可用的等宽字体**（含 NF / PL 变体）                                      | 见下文「字体探测」                                               |

集中定义：`src/theme.mjs` 的 `ACRYLIC`（模糊半径等）、`surfaceTable`（表面与 alpha）、
`MONO_FONTS` / `MONO_FONT_BASES` / `MONO_FONT_SUFFIXES`（字体数据）；样式规则由构建脚本生成。

### 背景（材质场）与可读性的平衡

材质场是这套主题的「背景」：三团柔和色斑 + 一层带色相的渐变，画在 `body` 与 `body::before` 上，预模糊 28px。
表面越不透明，它就越看不见——这就是「背景怎么没了」的机制。

**0.9.8 的最终取值**（此前两次调整都过头了，这里定下来）：

| 角色 | 值 | 说明 |
| --- | --- | --- |
| 材质强度 | 暗色 **38%** / 亮色 30% | 原来是 30 / 24；色斑半径也放大一档（55/50/60），底层渐变掺 10% 主色相 |
| 地色 | root **0.84** / 画布 **72%** | 决定整体明度，也决定「样式表没挂上」时的下限 |
| 大面积表面 | 暗色 **0.32–0.48** | 画布 0.34、层 1 与侧栏 0.32、层 2 0.40、层 3 0.48 → 材质透过率约 **2/3** |
| 亮色表面 | **原值不动** | 0.30 / 0.24 / 0.72 等；实测单独过白底就有 8.9:1，没有理由抬 |
| 硬下限 | alpha ≥ **0.32** | 只有「会读成一个洞」的表面才被抬到这条线 |

可读性实测（两个最坏情况都算过）：

- **组合路径**（根 → 画布 → 表面）：**8.0–10.4:1**，远高于 AA。
- **材质最强处**（色斑最亮的一像素，文字直接压上去）：暗色 **4.57:1**、亮色 5.24:1；再叠加表面后最差 **5.50:1** / 5.92:1。
- **降级路径**（只剩 token、样式表没挂上）：单独过白底 1.30–1.59:1——**不再宣称 AA**，靠硬下限保证「不是洞」。

构建守卫：alpha < 0.32 且单独过白底 < 1.6:1 → 判为洞，`exit 1`；组合后 < 6:1 同样 `exit 1`。
守卫常量写死在 `scripts/build.mjs`（`GUARD_*`），刻意不从 `theme.mjs` 读——否则调旋钮会顺手把守卫关掉。

## 安装

```sh
# 从 GitHub
dsh plugin --profile desktop add github:LeoLee0097/dsh-desktop-acrylic

# 从本地目录（-w 必需，profile 目录本身是 pnpm workspace 根）
dsh plugin --profile desktop add -w /absolute/path/to/dsh-desktop-acrylic
```

安装后**完全退出并重启** DSH Desktop。此后单独重载渲染进程也会重新拉取客户端包。

### 版本兼容性

| 插件版本 | 支持的 DSH | 说明 |
| --- | --- | --- |
| **0.9.34+** | **0.4.0-rc.2 已验证** | 实测 DSH 0.4.0-rc.2：运行 bundle `0.9.34+…`；中和 rc.2 输入区 `composerSeat` 的透明→`bg-base` 渐变遮罩，修复暗色下输入区底部比对话区更深、底部出现横向色差与右侧分叉的问题 |
| **0.9.33+** | **0.4.0-rc.1 已验证** | 实测 DSH 0.4.0-rc.1：运行 bundle `0.9.33+ff8590f0`，peer 范围含 `^0.4.0-rc.1`；补齐 0.4 新增的卡片表面别名，代码评审页在 Tokyo Night 亮/暗两套皮肤下均为半透明卡片（470 tokens） |
| **0.9.28+** | **0.2.2-rc.5 已验证** | 实测 DSH 0.2.2-rc.5（`dsh-client-*` 0.2.2-rc.5、cordis 4.1.0、schemastery 3.19.0、genui 0.3.4）：宿主三条路由全部 200、皮肤 token 落盘、`chrome on`；同一版补全文案的「字面色值 token」并修插件页吸顶色块。读清单的 `peerDependencies` 仍按 0.2.x 三条线接受 |
| **0.9.24+** | **0.2.2-rc.1 已验证** | 实测 DSH 0.2.2-rc.1（`dsh-client-*` 0.2.2-rc.1、cordis 4.1.0、schemastery 3.19.0）：peer 范围扩为 `^0.2.0-rc.1 \|\| ^0.2.1-rc.2 \|\| ^0.2.2-rc.1`。0.2.2 在原色阶里加了一批中间步，新界面的插画 / 预览标签 / `state-done` 都从这些步取色，皮肤已同步补齐（见 0.9.24） |
| **0.9.0+** | **0.2.0-rc.1 及更高** | peer 依赖对齐 `@deepseek-ai/dsh-client-* @ ^0.2.0-rc.1`、`@deepseek-ai/cordis @ ^4.0.4`；**移除**已下线的 `@deepseek-ai/dsh-client-runtime`，改为声明实际提供服务的包（`dsh-client-store` / `dsh-client-locale` / `dsh-client-ui-theme` / `dsh-client-ui-settings-general`） |
| **0.9.4+** | **0.2.1-rc.2 已验证** | 实测 DSH 0.2.1-rc.2：`dsh-client-*` 升到 0.2.1-rc.2，故 peer 范围改为并集 `^0.2.0-rc.1 \|\| ^0.2.1-rc.2`，两条线都接受。另**移除** `@deepseek-ai/dsh-client-store` 的 peer 与 inject 声明：该包随运行时打包（客户端代码仍 `require` 它），但**不在共享包清单里**，声明 peer 只会得到「未知包」的误判 |
| **0.9.2+** | **0.2.0-rc.2 已验证** | 在 DSH 0.2.0-rc.2 上实测：全部 peer 满足（`^0.2.0-rc.1` 覆盖同 0.2.0 三元组的预发布版本，如 rc.2）。注意**精确版本豁免是按 DSH 版本记账的**：升级 DSH 后老的 exemption 全部失效，需要按新版本重新生成 `compatibility.json` |
| 0.8.x 及更早 | 0.1.0-rc.6 一线 | 仍声明 `dsh-client-runtime ^0.1.0-rc.6`，在 DSH 0.2.0-rc.1 上会被插件管理器判定不兼容 |

若你从 0.8.x 升级到 0.9.0：拉到新版本后重启 DSH Desktop 即可，插件管理器会重新读取
`peerDependencies`；若仍提示不兼容，请重新执行上面的安装命令刷新 profile 的依赖记录。
本次升级**不涉及任何客户端 API 变更**——`__ModuleLoader__`、`ctx.slots.inject/register`、
`ctx.theme.register`、`ctx.on('theme/change')`、`webServer.register({ kind: 'exact' })`
在 0.2.0-rc.1 中均保持不变（已逐一核对）。

### 网页端（web profile）

> **声明**：开发者主要在 DSH Desktop 内测版中使用本插件，**未在网页端进行过测试**。如遇异常，
> 请把设置行诊断信息（`preference` / `matched` / `masks` 等）一并反馈。

同一插件可直接装到 web profile——桌面端本来就跑在 `@deepseek-ai/dsh-web-app` 上，浏览器半边
按 `platform: "web"` 声明，安装命令只是把 profile 换掉：

```sh
dsh plugin --profile web add github:LeoLee0097/dsh-desktop-acrylic
# 或本地目录
dsh plugin --profile web add -w /absolute/path/to/dsh-desktop-acrylic
```

网页端与桌面端的差异（客户端已自动降级，无需配置）：

- **持久状态**：宿主路由不可用时回退 `localStorage`——网页端 origin 固定，这层反而比桌面端更稳；
- **字体列表**：宿主目录扫描不可用，只剩渲染进程探测（候选目录见下文「字体探测」）；
- **视觉效果一致**：材质底层、磨砂面板、遮罩模糊全部在页面内完成，本来就不依赖窗口材质；
  若 web 构建的 DOM 类名不同导致候选选择器失配，诊断行的 `matched` / `masks` 会如实显示 0。

安装后**完全退出并重启** DSH Desktop。此后单独重载渲染进程也会重新拉取客户端包。

> 注意：**宿主半边（`lib/index.js`）的改动只有重启进程才会生效**，因为它的路由表在进程启动时
> 注册。客户端半边（`lib/client.js`）与数据表只需重载渲染进程。这一区别曾经导致过
> 「明明改了却 404」的误判，故明确写在这里。

## 使用

**设置 → 通用 → 「Tokyo Night 主题」**：

- **主题**：暗色 / 亮色 / 默认 —— 点击即时切换；
- **亚克力**：模糊已开 / 模糊已关 —— 关掉只去模糊、保留主题；
- **界面字体 / 代码字体**：同一个可搜索下拉，选中即生效，可「恢复默认」；
- **诊断行**：`当前偏好 · bg-base 计算值 · chrome on/off · hosts 已挂载/候选 · frost n · panels n`。

`bg-base` 取自 `getComputedStyle(document.body)`，是浏览器实际解析出的值——用来确认主题真的
落到了级联上，而不是「看起来没变化」。

### 字体探测

浏览器**不允许**枚举系统已安装字体，因此字体列表由两条路合并而成：

1. **渲染进程探测**（总是可用）：候选名字来自 `MONO_FONT_BASES` × `MONO_FONT_SUFFIXES`
   （42 基名 × 6 后缀 = 252 个探测名，后缀含 `NF` / `NFM` / `Nerd Font` / `Nerd Font Mono` / `PL`）。
   用 canvas 测量候选字体与三个 fallback 下的同一段文本宽度，任一不同即判定存在。
2. **宿主目录扫描**（路由可用时）：读取系统字体目录，解析字体文件的 `name` 表（族名）与
   `post` 表的 `isFixedPitch`（格式自带的等宽标志），因此能发现候选表之外的族（含 CJK 等宽）。

两者取并集。诊断字段 `fontSource` 会如实报告 `probe` / `host` / `host+probe`，`fontCount` 是条目数。

```sh
node scripts/check-fonts.mjs          # 打印宿主扫描结果（等宽清单）
node scripts/check-fonts.mjs --all    # 另外打印全部族名
```

## 项目结构

```
dsh-desktop-acrylic/
├── src/
│   ├── theme.mjs          # 调色板、两套皮肤、面板/纹理/字体/桥接 CSS（手写，规范来源）
│   └── client.tpl.js      # 浏览器半边模板（手写）
├── scripts/               # 维护工具，整个目录不入上传（.npmignore）；安装直取 GitHub 即可
│   ├── build.mjs          # 构建 + 自检 → 产出下面两项
│   ├── check-fonts.mjs    # 本机字体扫描的调试工具
│   ├── check-plate.mjs    # 二次涂面清理的桩 DOM 断言（含振荡回归）
│   ├── paths.mjs          # 维护脚本共用的路径解析（profile / app.asar）
│   └── …                  # 维护工具：asar 读取、令牌比对、插件豁免，见 scripts/README.md
├── lib/
│   ├── index.js           # 宿主半边：状态路由 + 本机字体路由
│   └── client.js          # 浏览器半边（GENERATED，勿手改）
├── themes/
│   ├── tokyo-night.json
│   └── tokyo-night-day.json
├── docs/desktop-window-material.md
├── cordis.patch.yml       # profile 补丁层：insert 一个 loader 条目
├── package.json           # DSH 清单：dsh.bundle.patch + dsh.client.inject（不含任何 npm 发布配置）
└── LICENSE / README.md / .gitignore / .gitattributes / snapdark.png / snaplight.png / setting.png
```

```sh
node scripts/build.mjs
```

构建脚本在写盘前做四类自检，任一条不通过就直接失败：

1. **占位符**全部被替换，且无残留；
2. **皮肤**数量 / id / 配色方案、默认主题与语言字典一致；字体数据表非空；
3. **token 取值**必须符合保守语法（`#hex`、`rgb(a)`、`color-mix`、`blur(..) saturate(..)`、
   `transparent`、`<n>px`，或指向自身别名 token 的 `var(--dsw-…)`），且不含分号花括号；
4. **CSS 安全**：模糊必须挂在 `::before` 图层上、磨砂面板必须带不透明底色 token，且没有任何规则
   给布局容器本体加滤镜或定位。

## 诊断

插件把运行实况上报给宿主路由，写入 `~/.dsh/dark-acrylic-state.json`：

```sh
curl http://127.0.0.1:<端口>/dark-acrylic/state       # 状态与上报
curl http://127.0.0.1:<端口>/dark-acrylic/fonts       # 本机字体目录（host 扫描）
curl -X PUT http://127.0.0.1:<端口>/dark-acrylic/preference \
  -H 'content-type: application/json' \
  -d '{"preference": "tokyo-night"}'                  # 主题偏好落盘到 profile 补丁层
curl http://127.0.0.1:<端口>/dark-acrylic/preference   # 回读各 profile 补丁层的 ui-theme 偏好
```

```json
{
  "version": 3,
  "build": "0.9.30+c1e0a506",
  "plugin": "tokyo-night-theme",
  "themes": ["tokyo-night", "tokyo-night-day"],
  "chosen": "tokyo-night",
  "acrylic": true,
  "font": "LXGW WenKai Mono",
  "codeFont": "",
  "preference": "tokyo-night",
  "chrome": true,
  "hosts": 0,
  "hostStats": { "matched": 23, "armed": 0, "skipped": 23 },
  "frost": 0,
  "panels": 1,
  "masks": 1,
  "heals": 0,
  "plateHeals": 0,
  "pagePlates": 2,
  "pagePlateTargets": ["div.cm_section 92% rgba(229, 232, 242, 0.54)", "div.wtg9ga_root 98% rgba(238, 240, 245, 0.3)"],
  "pagePlateDebug": [],
  "layer": "written",
  "fontSource": "probe",
  "fontCount": 18,
  "panelDebug": ["div.ZTP_x 900x600 → flat"],
  "maskDebug": ["div.aGz_z → mask"],
  "computed": {
    "bgBase": "rgba(22, 22, 30, 0.1)",
    "sidebar": "rgba(15, 16, 23, 0.1)",
    "menuBlur": "blur(24px) saturate(1.15)"
  },
  "instance": "…",
  "at": "…"
}
```

`hosts` / `hostStats` 用来解释「为什么某处没有磨砂」：`matched` 是候选容器数，`armed` 是成功
挂上模糊层的数量——布局列普遍是静态元素，被守卫拒绝是正常结果。`heals` 是静默重置侦测触发恢复
的次数（健康 shell 中恒为 0，持续大于 0 说明 shell 在反复重置偏好）；`layer` 是偏好落盘状态
（`written` / `unchanged` / `error` / `unavailable`）。

`panels` 是当前挂着磨砂面板的对话框数量；`panelDebug` 逐条说明**为什么**被挂上或被跳过：
`div.… 900x600 → flat`、`→ positioned`、`→ skip(static, anchored=3)`、`→ skip(small)`。`anchored` 是
框内 `position: fixed/absolute` 后代总数——静态对话框本体不是包含块，滤镜一旦落在本体上，这些后代
会被重新锚进框内并被裁剪（工具栏只显示一半），所以含锚定后代的静态对话框一律不做 flat 磨砂。对话框
没效果时，先看这一行。

`masks` 是背后遮罩被磨砂的数量；`maskDebug` 记录遮罩命中情况：`div.… → mask`（命中）或
`div.… → no-mask`（没找到符合「视口级 fixed/absolute 覆盖层」的父级或相邻兄弟——原生
`<dialog>` 此时仍走 `::backdrop` 规则）。背景没磨砂时先看这一行。

`pagePlates` 是被清掉的**二次涂面**数量；`pagePlateTargets` 逐条给出元素、占所在列的面积、以及被清
之前的实际颜色；`pagePlateDebug` 给出被**拒绝**的候选及原因（`edged` / `band`），没有候选时是
`no-scope`（选择器没匹配到列）、`no-ground-token`（读不到底色 token）或 `truncated N`（列内节点超过
600，扫描被截断）。这行是「明明改完了还有色差」的第一现场：被清掉的与拒绝的候选必须能分开看。

## 踩过的坑（都写进了构建自检或注释）

1. **不要给布局容器本体加 `backdrop-filter`**：它会让元素成为 `position: fixed` 后代的包含块，
   而桌面端把侧栏开关、新建会话按钮正是这样钉在标题栏上的——结果就是控件重新锚定、直接消失。
2. **静态容器里不能放绝对定位的模糊图层**：伪元素会逃逸到最近的定位祖先、铺满视口，
   把整个界面连同文字一起糊掉（这正是早期「文字不显示」的原因）。因此模糊层只在容器
   **已经是定位元素**时才挂载。
3. **字体变量不能自引用**：`--dsw-font-family: X, var(--dsw-font-family)` 是 CSS 循环，
   会让该变量与所有读取它的 `font:` 简写一起失效。
4. **设置槽位只给行组件三样东西**：`t`（来自 `locale`）、`useStore`（来自 `store`）、
   以及 `inject(actions)` 的返回值——props 上没有环境里的主题服务。
5. **「透」与「磨砂」是两件事**：透明来自 alpha，磨砂来自对背后内容的卷积；背后必须存在
   可被卷积的纹理，否则调大半径也看不出变化——材质底层就是为此存在的。
6. **原生控件的样式与滚动不受页面控制**：`<select>` 的弹出列表是系统级窗口，只能靠
   `color-scheme` 间接影响，长列表的滚轮行为也不可靠；需要可控的下拉就得自绘。
7. **方向性纹理只作用于一列时就是接缝**：给侧栏单独加「顶光 + 内高光」会在列的上边缘造出一条
   亮线；要连续就用无方向的均匀颗粒。
8. **明暗感知不对称**：同一份颗粒强度，浅色颗粒叠深底很明显，深色颗粒叠浅底几乎看不见，
   所以两套主题的同名参数不能共用一个数值。
9. **对话框不一定是定位元素**：模糊若只挂在 `::before` 上，静态面板（设置窗口就是这种）会被守卫
   整体跳过、表现为「完全没效果」。要覆盖两种结构，就得有一条把模糊直接加在元素上的兜底路径，
   并且先排除含 `position: fixed` 后代的对话框——那类后代正是滤镜会重新锚定的对象。
10. **运行时主题偏好只在内存里，且 shell 重建后会重放启动时组合的会话快照**：切换模型、思考强度、
    开关设置窗口等任意设置变更都会重建客户端树，把偏好重置回快照值（经我们界面选的主题从未进过快照，
    故为 `system`）——且不发可靠事件、不重读补丁层（已验证：重置从不写 `cordis.patch.yml`，运行期写
    补丁文件也进不了运行中的会话）；快照应用的时机还在我们插件 `apply` **之后**，所以启动时 `setTheme`
    总是先赢后输。对策就是 0.8.6 的恢复网：偏好落盘进补丁层（跨重启有效）、DOM 突变 / 点击事件驱动
    heal、`theme/change('system')` 签名**立即**重断言 + 事后回读补丁层判定（真选则让位）。
11. **一列一层：半透明 token 数的是「叠了几次」，不是「什么颜色」**（0.9.31）。shell 的每列都会自涂
    一层底，页面/侧栏组件还会在列内**再涂同一层**。官方主题里这个 token 不透明，三层和两层长得一样；
    我们的皮肤把它做成 0.3 alpha，于是三层比两层肉眼可见地深一档——这就是「主栏目/侧栏有色差」。
    治法是在**两套色板**下让布局列都不再自涂（剩 `frame` 一层），Windows 标题栏带那条 `::before`
    也一并清掉（它同样是 frame 已经涂过的那层），并把列内「大于半列、无边框无圆角、填色等于底色
    token」的盒子按测量清掉（`armPagePlates`）。暗色侧栏深一档原本是刻意设计，后来在暗色标题栏带上
    又被报成接缝（侧栏 logo 块 `#191B26` vs 标题行 `#1E202D`，边界正是列边），于是这条例外也一并去掉；
    要恢复只需给选择器加回 `body:not([data-ds-dark-theme])`。
    另外，**清理规则和测量必须解耦**——被自己的规则清成透明的盒子会「不再合格」，下一趟又标回来，
    形成 4Hz 闪烁；读之前先摘标记是这条的固定写法，`scripts/check-plate.mjs` 有专门用例。
12. **`:root` 就是 `<html>`：别再写 `:root[…] html[…]`**（0.9.31 踩过一次，代价是「顶栏没修好、列又失效」
    整段 CSS 白干）。这是自指的祖先后代关系——`html` 不可能是 `html` 的后代，选择器解析得通、构建守卫
    照过（它只比对子串），但**一条都匹配不到**；当时只有运行时那一半在工作，看起来就像「改了没生效」。
    shell 的 `data-platform` / `data-windows-titlebar` 也都在 `<html>` 上，所以它们要接在 `:root`
    那个复合选择器里：`:root[data-dwa-theme]:not([data-platform='darwin']) [class*="_sidebarCol"]`。
    构建现在有一条**结构**守卫：任一选择器在 `:root[…]` 之后又出现 `html`，构建直接失败。

## 已知边界

**Windows 上主窗口没有申请窗口材质**（只有欢迎窗口有；macOS 主窗口是 `vibrancy: "sidebar"`）。
因此本插件在 Windows 能做到的是：配色、半透明表面、面板与浮层的磨砂，以及一层应用内的材质
色场；「主界面透出桌面」需要桌面端主进程给主窗口加 `backgroundMaterial: "acrylic"` 与透明
底色，见 [docs/desktop-window-material.md](docs/desktop-window-material.md)。

`prefers-reduced-transparency: reduce` 时模糊层自动停用。

**宿主模糊层（`hosts`）在 0.2.2 上挂不上**：该层要求容器已定位，而 0.2.2 把侧栏与中栏都改成了
`position: static`；给它们加 `position` 会让窗口控制按钮的 fixed 锚点失效（v0.3.x 的事故），所以
运行时如实跳过，诊断显示 `hosts 0/4`。视觉损失很小——材质场本身已是模糊的，面板再叠一层等同没有
变化。真正需要「面板后内容被模糊」的场景（对话框、菜单、遮罩）走的是另一套规则，不受影响。

## 变更记录

- **0.9.34** — 修复 DSH 0.4.0-rc.2 下输入区底部出现颜色分叉。

  - **根因**：0.4.0-rc.2 给输入区外层 `[class*="_composerSeat"]` 加了 `background: linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-bg-base) 0%, transparent) 0px, var(--dsw-alias-bg-base) 36px)`，用来把输入区上方的对话内容渐变遮住。官方主题里 `--dsw-alias-bg-base` 是不透明底色，渐变与页面同色看不出来；我们的暗色皮肤里它是 `rgba(22, 22, 30, 0.34)`、亮色为 `rgba(238, 240, 245, 0.3)`，这层渐变会在输入区底部再叠一次半透明底色，使输入区（含「论衡开工」与统计条）比上方对话区明显偏深。修复前实测在输入区座顶（CSS y≈996）出现一条横贯内容列的硬边：座外右侧间隙 y840→y880 从 `rgb(30,37,48)` 掉到 `rgb(27,31,42)` 左右。
  - **改法**：在 `buildScrimCss()` 中给 `:root[data-dwa-theme] [class*="_composerSeat"]` 加 `background: transparent !important`，让输入区只透出列本身的唯一地面（frame + 材质场），不再重复涂一层 `bg-base`；输入卡片、dock、「论衡开工」卡片各自的玻璃表面不变，故文本可读性不受影响。
  - **守卫**：`build.mjs` 自检新增「基础 CSS 必须包含 composerSeat 中和规则」，缺失即构建失败。
  - **验证**：构建通过（470 tokens）；重新加载后运行 build 为 `0.9.34+…`。运行中探针显示 `composerSeat` 的计算样式为 `bg=rgba(0,0,0,0)、img=none`，`phase=active`；与修复前同尺度截图对比，座外右侧间隙 y840→y880 的跳变由 `−3.2/−5.4/−7.1` 收窄到 `−0.5/−0.7/−0.6`，输入区底部缝隙背景整体提亮约 `+2…+5`（例如 y900 处从 `rgb(26.3,30.8,41.0)` 升到 `rgb(28.7,35.7,46.8)`）。输入卡片、dock 与「论衡开工」卡片自身的玻璃表面不变；剩余的自上而下变暗来自材质场自身的渐变，没有硬边。规则不区分明暗皮肤，亮色同样生效（亮色未单独截图复验）。

- **0.9.33** — 适配 DSH 0.4 新增的「代码评审」页等卡片表面：亮色 Acrylic 下提示卡是纯白块，暗色下是近白块。

  - **根因**：0.4 的评审页（以及 deliverables / plan / schedule 的卡片）用到 `--dsw-alias-card-fill` / `--dsw-alias-card-fill-hover` / `--dsw-alias-card-tile-fill`。官方皮肤把 `card-fill` 指向 `--dsw-static-neutral-50`（亮色） / `--dsw-static-neutral-850`（暗色），而本皮肤的色阶重映射后，亮色 `neutral-50 = #fbfcfe`、暗色 `neutral-50 = #c0caf5`；0.9.32 的 467 个 token 没有覆盖这三条别名，于是回退到不透明近白。修复前亮色实测卡片填充 `#fafcfe`，与页面上的玻璃表面明显不同。
  - **改法**：`surfaceTable` 把三条卡片别名并入三级玻璃表面（与 `bg-layer-1/2/3` 相同的取值：亮色 `0.24 / 0.54 / 0.72`，暗色 `0.32 / 0.40 / 0.48`），卡片重新半透明；token 总数 467 → 470。
  - **守卫**：`build.mjs` 要求每套皮肤都声明 `card-fill` 与 `card-fill-hover`，并把它们纳入不透明度校验（`TEXT_SURFACE` 增加 `/^--dsw-alias-card-fill/`），缺失或过于透明都会让构建失败。
  - **验证**：`node scripts/build.mjs` 通过（composed ≥ 6:1）；重新加载后运行 build 为 `0.9.33+ff8590f0`。亮色主题（`tokyo-night-day`）下评审页两张提示卡填充由实色 `#fafcfe` 变为 `rgb(219,220,241)` 一类的玻璃色（相邻背景 `rgb(213,222,239)`）；暗色主题（`tokyo-night`）下卡片填充为 `rgb(44,49,74)`（正文区域 `rgb(29,31,47)`）。搜索框、侧栏、正文的颜色不变；验证后已把主题偏好切回原来的 `tokyo-night-day`。

- **0.9.31** — 「主栏目/侧栏/顶栏和旁边有色差」的四次反馈，其实是同一件事：同一个半透明 token 在不同列里**叠了不同的次数**。

  - **量到的证据**：设置面板内容区 `#E6E8F1` 对着面板 `#EEEFF4`，边界是一条直角硬边、正落在页面左上角；主窗口侧栏又比正文多一层——亮色下 `frame`、`_sidebarCol` 和侧栏自己的 `.wtg9ga_root` 都涂 `--dsw-specific-sidebar-fill`（与 `bg-base` 同为 `rgba(238,240,245,0.3)`），而正文只有两层。不透明 token 叠几层都一样，半透明 token 每多一层就是一条看得见的台阶。
  - **第三处（暗色标题栏带）**：暗色皮肤里侧栏本来就比正文深一档（0.9.x 的刻意设计），但在顶部带上被放大成明显的方块——侧栏 logo 块实地取样 `#191B26`，标题行 `#1E202D`，边界正是列边；而标题栏带自己那条 `frame::before` 又涂了一层 frame 已经涂过的 `--dsw-specific-sidebar-fill`，于是「带子」比下面的列还多一层，接缝只是被挪了一行。
  - **第四处（选择器修好后又暴露的两处）**：列真的清空之后，现场报告变成「设置菜单里费用的主栏位比周围深」「侧栏和主界面不一致」，而诊断第一次给出了直接证据——`pagePlateDebug` 写着 `section._tabHost_… 100% edged`：设置页的内容面板**占满整列但带圆角**，被「无边框/无圆角」这条守则当成卡片拒掉了；同时 `truncated 2` 说明有两只作用域被 600 节点上限截断，真凶可能根本没扫到。改法：**满列即地面**——面积 ≥ 85% 的盒子即使带圆角/边框也清（卡片是「部分」盒子，仍受边界保护）；节点上限 600 → 2000，并**先扫直接子元素**（页面地面通常就在这层，文档序会把长树的真凶挤到上限之外）；诊断里每条候选/拒绝都带上所在作用域，截断也计数。
  - **第五处（诊断再升级 + 判定换标尺）**：上一版构建**确实在跑**（`build 0.9.30+586b8210`、`pagePlates: 3`、三列 `bg=rgba(0,0,0,0)`），可两处观感照旧——说明清掉的那几个盒子不是真凶。于是诊断再加一层：报告新增 `content`，逐列打印**祖先链**（`<body>` → 该列，每层实际计算出的底色或「渐变」）与**列内最大的 5 个涂面**（面积、颜色，外加 `b…/r…/sh` 的边框/圆角/阴影标记）；设置对话框也纳入扫描——它此前从未被扫到，因为 `armDialogPanels` 在 0.2.2 上找不到候选（`panels: 0`），而这一趟只扫「已挂磨砂」的面板，现在改成按「最大的 overlay-ish 盒子 + 其最大子元素」自己找。判定同时换标尺：**只有边框或阴影**才否决（这张 shell 里卡片都带 `border: 0.5px`），**圆角不再保护**——圆角正是页面面板的常态，之前就是它让设置页那块内容面板一直留着底色；满列（≥ 85%）即使带边框也清。
  - **第六处（普查一上线就抓到真凶）**：`content` 第一次报告就把两处都点名了——① `right paints: div.lc-root 95% color(srgb 0.97451 0.978431 0.990196) [b0/r0]`：右栏根节点画的是**不透明**近白，它不是我们的任何表面 token，所以「按 token 比对」永远匹配不上，这就是右栏比主界面浅的原因；② `dialog: none` + `panels: 0`：设置窗口**没有**带 `role="dialog"` / `aria-modal` / `data-shortcut-modal` 里的任何一个，所以它从来没进过扫描范围。改法：① 新增「不透明即地面替身」规则——填色 alpha ≥ 0.95、覆盖满作用域、无边框的盒子直接清（不透明但只占一部分的盒子仍是卡片，保持不动，否则会打洞）；② 对话框改成**结构发现**：`body > :not(#root)` 的 portal 加常见类名，取 ≥15% 视口里最大者，连同它的最大子元素（面板）一起扫，对话框内的「满」阈值取 0.55（内容面板填的是面板，不是整列）；③ 普查新增 `portals` 一行，把 portal 名单和各自底色写出来。断言 20 → **22**。
  - **测试补强**：`check-plate.mjs` 增加「满列圆角面板」「只有圆角的部分盒子」「不透明满列地面」「不透明部分盒子必须仍被拒」「带边框的卡片必须仍被拒」等用例。
  - **CSS 半边一度整段无效（已修，教训见「踩过的坑」第 12 条）**：上面两条样式规则最早写成 `:root[data-dwa-theme] html:not([data-platform='darwin']) …`——`:root` 就是 `<html>`，这等于要求 `<html>` 是它自己的后代，**一条都匹配不到**。构建守卫当时只比对子串（`class*="_sidebarCol"` 在，就认为在），运行时那一半照常工作，于是现场表现成「设置页好了、侧栏没好、顶栏没好」——正好是逐次反馈的顺序。现在改成 `:root[data-dwa-theme]:not([data-platform='darwin']) …` 与 `:root[data-dwa-theme][data-windows-titlebar] …`，并新增结构守卫：`:root[…]` 之后再出现 `html` 就构建失败。
  - **样式层改法（`buildColumnCss`）**：非 macOS 下布局列（`_sidebarCol` / `_centerCol` / `_rightbarCol` / `_bottomRow`）在两套色板下都不再自涂底色，整窗只剩 `frame` 那一层；Windows 标题栏带的 `::before` 底色也一并清掉（只清底色，不动元素——它同时是窗口拖动区，app-region 是几何不是涂色）。macOS 侧栏是 vibrancy 上的洗染渐变，`background-image: none` 会把它删掉，所以排除。类名匹配用 `[class*="_sidebarCol"]` 而不是 `$=`——多挂一个修饰类就会让 `ends-with` 静默失配，而只看选择器字符串的构建守卫照样绿。
  - **运行时改法（`armPagePlates`）**：这类盒子的类名是 CSS-module 哈希、每个插件都不一样，所以**量而不是猜**——列内面积 ≥ 30%、无边框/无圆角/无阴影、非 `sticky`/`fixed`，且填色**等于底色 token**（`GROUND_TOKENS`，含 `--dsw-specific-sidebar-fill`）的盒子打上 `data-dwa-plate`，由样式表清成透明。不用 alpha 阈值：暗色的页面涂层是 `bg-base` 0.34，侧栏自己那层是 0.32，没有哪个数字能同时区分两者——token 可以。
  - **评审抓到的 bug（已修）**：这一趟原本直接读 `getComputedStyle().backgroundColor`，可它自己那条规则已经把被标记的盒子置成透明——于是第 N 次 re-arm 标记、第 N+1 次量到透明就摘标记、第 N+2 次再标上：侧栏/页面在 250ms 去抖节奏上以约 4Hz 闪，`pagePlates` 在 1/0 之间跳。修法是**读穿自己的规则**：带标记的节点先摘标记再量，同一次任务里再决定加不加回（浏览器只画一帧）。`pagePlateTargets` 同时改为记录清理前的颜色，否则诊断会写出「清掉了 `rgba(0,0,0,0)`」——与 0.9.27 修过的「诊断说谎」是同一类问题。
  - **验证**：`node scripts/check-plate.mjs`（新增，**18** 条断言，其中**模拟 CSS 反馈**的振荡回归用例是关键；把「先摘标记再量」那一行删掉，该用例立刻变红，已实测）；`node scripts/build.mjs` 自检共**四条**守卫（列规则存在、不许再被限定回亮色、标题栏带的重复底色必须清掉、`:root[…] html[…]` 这种必然失配的选择器直接失败，外加 bundle 必须仍在调用 `armPagePlates`，防止只留下 CSS 半边）；编码检查全过，构建产物与源一致。
  - **上传边界**：新增 `.npmignore`，**整个 `scripts/` 不进任何上传**（13 个工具脚本 + `scripts/README.md`；`npm pack --dry-run` 实测 32 项 → 19 项、工具文件 0 个）。仓库里仍保留它们，因为安装可以直接指 GitHub 仓库并免构建；`screenshots.json` 与三张预览图保留在包里，那是上架预览要用的。`scripts/README.md` 里「只有 `build.mjs` 与 `check-fonts.mjs` 会随包发布」的旧说法随之删掉。
  - **仍然没有的**：没有自动化 UI 测试，视觉结论依旧靠状态文件里的实测字段加截图取样；macOS 未验证。

- **0.9.30** — 找到「主栏目和左侧栏有色差」的真凶：是我们自己给左侧栏单独刷的一层颗粒纹理。

  - **量到的证据**（`frameCensus` 的实测输出，主窗口）：`sidebar 280x1181 bg=rgba(238, 240, 245, 0.3) img=gradient` 与 `center 1626x1181 bg=rgba(238, 240, 245, 0.3) img=none` —— **两块用的是同一个 token，一个 alpha 都不差**，差别只在左侧栏多了一张 `background-image`。
  - **那张图是哪来的**：`FROST_SELECTORS` 把 `_sidebarCol` 列成了磨砂颗粒的目标（`buildFrostCss` 的 3px 点阵）。它原本是为了让「不能模糊的侧栏」也有材质感，但 0.2.2 里布局列都是 static，真正需要模糊的地方一个都挂不上，于是这层颗粒成了**只有左侧栏有、其它列都没有**的纹理 —— 一行同色的面板里，被单独标出来的那一列看起来就是「色差」。
  - **改法**：`FROST_SELECTORS` 清空（机制保留：属性、CSS、诊断都在，需要时把选择器加回来即可）。左侧栏与主栏目因此完全同色、同材质，只剩窗口材质场自身的柔光。
  - 顺带说明：暗色皮肤里两列的色调本来就有意不同（侧栏更深一列），那是 0.9.x 之前确认过的设计；亮色皮肤两列本来就该一致，现在才真的做到。

- **0.9.29** — 为了定位「主栏目和左侧栏有色差」，把诊断做成能自证的两条证据。宿主半边改了代码，**需要完全退出并重启应用**：

  - **为什么上一轮采集是空的**：主窗口和设置窗口是两个渲染进程，两边都往同一个 `dark-acrylic-state.json` 上报，谁最后写谁覆盖。设置窗口那份带着面板和普查的报告，被主窗口随后的上报盖掉了（读到的 `panels: 0`、`scope=div.mP3x-q_overlayLayer 100%` 全是主窗口的）。现在宿主按实例分槽保存：`instances` 最多留 4 条，每条带 `build` / `panels` / `census` / `frame`，顶层字段仍是最后一次完整上报（向后兼容）。
  - **第二个探针 `frameCensus`**：直接报 `body` / `frame` / `sidebarCol` / `centerCol` / `bottomRow` 各自**实际计算出的背景与是否有渐变**。这一步是因为「有色差」有两种完全相反的成因：两层半透明表面叠涂（硬边）与材质场自身的横向渐变（无硬边），截图无法区分，修法也相反（前者要拆掉一层，后者要压平渐变），先量再修。
  - **普查放宽并自述**：不再要求浮层是 fixed/absolute，面积阈值 35% → 20%；输出第一行固定是 `scope=…` 或 `no-scope candidates=N viewport=WxH`，失败也能看出卡在哪。缓存签名加入突变修订号，层内内容变了不再返回旧结果。
  - **不再依赖重启也能生效的客户端规则**：上报前先 `GET` 一次状态文件；如果文件里已有**另一个实例**在 120 秒内写下的「带面板」报告，而本次上报没有面板，就直接让位不覆盖。这样设置窗口那份带面板+普查的报告能留住，主窗口的常规上报不会把它冲掉；超过 120 秒自动恢复（窗口关掉后不会永久阻塞）。宿主分槽在下次真正重启进程后才生效，两条路互不依赖。
  - 验证：宿主分槽 9 条断言（含 4 条上限与最旧淘汰）、普查与 frame 共 14 条断言（桩 DOM）、上报让位 8 条断言、构建守卫、38 条静态断言、编码检查全过。

- **0.9.28** — 按「所有的都查一遍」做了一次全量体检：查出 1 处结构性失效、1 类口径差异、1 组该补的
  token，其余核对为健康。

  - **体检方法**（能量化就不靠感觉）：① 用 `dsh-client-ui-theme` 的调色板块逐条比对皮肤覆盖；
    ② 对 shell 声明的 168 个调色板 token 做差集，再沿 `var()` 链解析到最终值，区分「跟随皮肤」
    与「字面色值」；③ 插件页那条色块用像素反解 alpha/亮度，而不是目测；④ 运行时判断只看状态文件
    里的实测字段（`chrome` / `hosts` / `frost` / `panels` / `masks` / `heals` / `plates` / `computed`）。
  - **补上 29 个字面色值 token**（两套皮肤各 29，总数 438 → 467）：工具栏按钮三件套
    （`button-tool-bar-fill` / `-hover` / `-fill-invisible`）、菜单分组吸顶底
    （`menu-group-header-fill`）、JSON 树七色（`json-tree-*`）、文件 diff 六色（`file-diff-*`）、
    反色描边三色（`border-inverted` / `border-inverted2` / `border-l2-darkmode-thin`）、拖放与图片
    遮罩（`bg-mask-drop` / `bg-mask-photo`）、上传进度轨（`specific-file-upload-track`）、引导页强调
    （`onboarding-accent` / `onboarding-secondary-fill`）、macOS 侧栏玻璃（`specific-sidebar-glass-*`
    四个）。这些在 shell 里是按调色板写死的字面色值，换主题不会跟着变——那个灰掉的工具栏按钮、绿得
    不对的 diff 都从这里来。取值一律从调色板派生，不新增颜色；`specific-file-upload-track` 是进度轨
    而不是承字表面，已加入两处「非文字表面」豁免。
  - **确认 53 个未覆盖的别名本来就跟随皮肤**：它们指向 `--dsw-static-*` 原色阶，而皮肤覆盖了整个
    色阶，所以 `alias-card-fill`（卡片底）、`alias-hovercard-*`、`alias-label-primary-dimmed` 等
    实际解析出来的已经是我们的颜色。以前这只是「大概没问题」，现在有解析结果作证据。
  - **1 处结构性失效（只记录，不改）**：宿主模糊层在新版里永远挂不上，原因见「已知边界」。要不要
    干脆删掉这一层，等你决定。
  - **1 处口径差异，不是 bug**：亮色皮肤里 `specific-sidebar-fill` 与 `bg-base` 取同一颜色/透明度
    是刻意的（侧栏与内容连成一整片，避免竖直接缝），暗色才保留更深的一列。体检时先读源码注释，
    才没有把它当缺陷改掉。
  - **同一类风险还有两处（未改动）**：会话页里工具块的吸顶披露头（`[data-disclosure-header]`）与
    压缩行按钮（`compactionButton`）会像插件页那样二次叠涂。它们没有页面级的 `data-scrolled` 可用，
    直接做成透明会让正文从标题底下穿过去，所以需要你定口味：保持现状，还是改成「磨砂 + 一层薄底」。

- **0.9.27** — 修「页面顶部长出一块色块」，并把清单里所有 npm 发布配置清掉：

  - **色块根因**：插件页的吸顶页头在页面自己的底色上又盖了一层 `background: var(--dsw-alias-bg-base)`，目的是挡住滚进页头下面的行。官方主题里这个 token 就是页面底色本身（不透明），第二层盖上去等于没盖；我们的皮肤把它做成了 **34% 的亚克力表面**，于是同一位置叠了两层——一层是「表面」，两层就是一块看得见的方块。
  - **量到的证据**：截图里内容区有一条贯通整宽的硬边（y≈223），边上方比下方正好暗一个 `rgba(22, 22, 30, 0.34)` 的量——三段取样反解出 alpha = 0.34、颜色亮度 ≈ 23，与 `bg-base` 的计算值逐位吻合；边界高度正好是页头的 `--plugin-header-paint-height`（`max(compactHeight, restHeight - offset)`），也就是页头被涂抹的那一段。
  - **修法**：静止时不涂（`background: transparent !important`），只在页面自己报了 `data-scrolled`（列表真的滚到页头下面了）时才恢复 `bg-base`，并同时挂上 `--dsw-menu-backdrop-filter` 的磨砂。静止时本来无可遮挡，视觉上无缝；滚动时仍是磨砂页头，不会让列表从标题底下穿过去。
  - 选择器用 CSS-module 类名里**可读的那半段** `[class*="pageBar"]`：DSH 的前缀是构建哈希（`V7pFBG_pageBar`、`mP3x-q_frame`…），不能写死。构建自检加一条：基础样式里没有这条中和规则就构建失败。
  - **`package.json` 只剩 DSH 清单**：删掉 `publishConfig` / `scripts` / `files` / `keywords` / `repository`——这些都只为 npm 打包发布服务，而本插件不再走 npm 分发（profile 里是 `file:` 链接，或从 GitHub 直装）。保留 `name` / `version` / `type` / `main` / `exports`（模块解析）、`dsh`（bundle 与 client 声明）、`peerDependencies`（DSH 拿它判定版本兼容：`dsh-app-boot` 的 `plugin-compatibility` 先看 `engines.dsh`，没有才逐条比 `@deepseek-ai/dsh*` peer）。
  - 构建命令随之改成直接 `node scripts/build.mjs`（`npm run build` 随 `scripts` 一起删掉）。
  - **顺手修掉一个诊断骗人的小 bug**：客户端热重载后，新的模块实例会用 `getElementById` 找回上一实例留下的 `<style>`，但没把它记进 `styleElements.chrome`——于是样式明明生效（`body` 的背景色确实算出了 `--dwa-canvas-base`），诊断行却一直显示 `chrome off`，`unmountStyle()` 也收不回那个元素。现在找回来的元素也记进槽位。
  - **诊断能自证版本了**：客户端上报新增 `build` 字段（`<版本>+<样式哈希 8 位>`），于是 `~/.dsh/dark-acrylic-state.json` 能直接说出「跑的是哪一版」。改完样式以后，「重载没生效」和「改动无效」是两种完全不同的故障，以前只能靠猜；现在前者一眼可辨。上报版本号 2 → 3。

- **0.9.26** — 修 0.2.2-rc.5 收口主题偏好带来的回归：重启后整套界面退回亮色、插件等于没装。宿主半边改了代码，需要重启应用：

  - **根因**：0.2.2 把 `ui-theme.preference` 收成闭合枚举 `light | dark | system`，并搬进宿主用户设置文档（`theme-settings.ts` 的 `THEME_PREFERENCES` + `z.union([...THEME_PREFERENCES])`）。补丁层里那条 `preference: tokyo-night-day` 启动时校验失败被丢弃，于是应用以默认亮色启动——诊断快照里的 `chosen: "light"`、`chrome: false`、`hosts: 0`、`frost: 0` 就是这个状态，卡片字体也退回 genui 自带的 Helvetica 栈。
  - **不再和枚举抢同一个键**：把 shell 的 `light | dark | system` 映射到两套皮肤（亮 / 暗一一对应，`system` 跟系统偏好），补丁层只把皮肤记在插件自己的条目下（`- id: dark-acrylic` / `config: skin: …`）——那条键上没有 schema 校验，组合树仍会照原样重放。用户在应用外观里显式选了原生主题时插件让位：自己存 `system` 作为让位标记，不再争抢。
  - **顺手清掉旧值**：写补丁层时删掉旧版本留下的、落在枚举之外的 `ui-theme.preference`，避免每次启动都校验失败；原生选择（`light/dark/system`）原样保留。
  - **恢复网重写**：`applyChosen()` 与 `heal()` 都改成「先算目标皮肤、再断言」，删掉原来那套补丁层回读确认（在枚举收口之后它只会误判成「用户自己选的」而永久让位）。
  - 补丁层写入的三条路径（追加、改写、幂等）有独立测试：`check-layer-0926.mjs` 针对真实 `cordis.patch.yml` 跑 8 条断言。

- **0.9.25** — 对齐 DSH 0.2.2-rc.5（genui 0.3.4、cordis 4.1.0）。这一版修两处回归；宿主半边改了代码，需要重启应用：

  - **宿主路由全部 400**：cordis 4.1 的 Context 代理对没有写进 `inject` 的服务直接抛错（`cannot get property "connection" without inject`），而本插件只声明了 `webServer`。于是每个请求都在来源守卫里抛异常，被 webserver 统一兜成 400 —— 诊断上报从 10 月起就断了，设置页的字体清单也拿不到宿主扫描结果。改用免 inject 的 `ctx.get('connection', false)`（cordis 自己的回落路径），并给拒绝状态加数字校验。
  - **卡片又长出底板**：genui 0.3.4 在 `--tv-*` 之上加了一层 `--tr-*`（411 个定义，默认亮色，靠 `data-tr-color-mode` 切换），卡片壳改成用 `--content-bg` 上色，它链到 `--tr-container-bg-default` 再兜底到字面量 `#fff` —— 上一版的 `--tv-color-bg: transparent` 够不到这个元素了。现在在卡片根上同时把 `--content-bg`、`--tr-bubble-content-bg`、`--tr-container-bg-default` 置为透明，`--text-color` 与 `--tr-text-primary/secondary/tertiary` 跟随文字色，`--content-box-shadow` 清零。
  - **诊断加宽**：`surfaceProbe` 现在同时读 `--content-bg`、`--tr-container-bg-default`、`--tr-text-primary` 和卡片内 `.tr-bubble` 的实际背景；`cardRules` 两层 token 都报。
  - **兜底不再靠猜 token 名**：genui 每加一层 token，名单就会漏一次。现在在 DOM 变动后（250ms 去抖）回读卡片根与 `.tiny-card` 的计算背景，凡是仍然不透明的就地内联清成透明并把阴影归零——内联样式压过任何普通样式表，所以下一版 genui 再换名字也不会把底板带回来。命中次数计入诊断的 `plates`。

- **0.9.24** — 对齐 DSH 0.2.2-rc.1（`dsh-client-*` 0.2.2-rc.1、cordis 4.1.0、schemastery 3.19.0）。这一版没有改视觉，补的是「新界面会从哪些色阶取色」：

  - **色阶补步**：0.2.2 在原色阶里加了一串中间步（`neutral-bluish-55/60/75/90/150/250/310/550/750/875`、`neutral-150/250/550`）。新界面的插画底 / 插画面 / 插画细节、文档预览标签、`onboarding-card-fill` 等别名都从这些步取色；缺一步不会报错，只会静默回落到 shell 自己的中性灰。现在按相邻锚点插值补齐（中性两族各 20 个 token）。
  - **violet 族与 alpha 步**：`state-done-primary` 现在走 `violet-600`（暗色）/ `violet-400`（亮色），代码增删行底色走 `green-500-a08` / `red-600-a08`——这些以前都没有，于是 diff 用的是 shell 自带的绿。现在按调色板生成 `violet-400/600`、`green-500-a08/a12`、`red-400-a12/600-a08`。
  - **一个跟不动色阶的别名**：`--dsw-alias-brand-primary-new-colorprimary-new-color` 在暗色块里指向 `deepseek-450`（我们的），亮色块却把值硬编码成 `#4176e6`，于是亮色皮肤会保留 shell 的蓝。改成两份皮肤都取调色板的 `blue`。
  - peer 范围加 `^0.2.2-rc.1`；两套皮肤各 438 个 token。
  - **字体偏好不再被抢**：0.2.2 给应用自带了一套字体设置（`--dsh-font-family-text` / `--dsh-font-family-code`），只有用户在应用里选过才会写入。插件原来用 `!important` 覆盖 `--dsw-font-family`，会让那个设置静默失效；现在写成 `var(--dsh-font-family-text, <插件字体>)` 的回退链：应用里设了以应用为准，没设则仍是插件选择器的字体，未设置时行为完全不变。卡片的 `--tv-font-family` 仍取插件字体（卡片排版由插件决定）；若改用应用内置字体，界面文字跟随、卡片保持插件字体，两者不再互斥。
  - **复核过、都没有变的接口**：主题服务 `getTheme` / `setTheme` / `register` / `on("theme/change")`、`settings.general.item` 插槽、`apply()` 仍把皮肤 token 全量写到 `<body>` 的内联样式上、`--dsw-mask-blur` 仍默认 `none`（我们的填充仍必要）、`--dsw-font-family` / `--ds-font-family-code` 仍是字体链的入口。

- **0.9.23** — 仓库里多了一组维护工具（`scripts/`），并把它们排除在发布包之外：

  - `paths.mjs` 统一解析 profile 与 `app.asar`。注意 DSH 的两个变量不是一回事：`DSH_PROFILE_DIR` 是目录，`DSH_PROFILE` 是 profile **名**（`desktop`）——把名字当路径会把 profile 解析到 `<cwd>/desktop`，这条在移植时踩过一次。
  - 新增八个工具：`asar-tool.mjs`（无依赖读 Electron asar：`list` / `grep` / `extract`）、`check-encoding.mjs`（U+FFFD / BOM 拦网，自动发现 `src`/`scripts`/`themes`/`lib`）、`diff-tokens.mjs`、`extract-static-tokens.mjs`、`probe-dsh-packages.mjs`、`plugin-exemptions.mjs`、`check-plugin-updates.mjs`、`check-provider-support.mjs`。用途、写盘范围、联网行为见 `scripts/README.md`。
  - `plugin-exemptions --write` 会先备份 `compatibility.json` 为 `.bak-<时间戳>`、打印新增/移除的豁免条目，再写入并回读校验——这个文件决定运行时接受哪些插件，不该静默覆盖。
  - **发布包收窄**：`files` 从整目录 `scripts` 改为逐条列出，只有 `build.mjs` 与 `check-fonts.mjs` 随包发布（11 个脚本 → 2 个，包内文件 23 → 14 个）。这些工具会读你的 `~/.dsh` 与应用安装目录，其中 `--write` 还会改 profile，不适合发给使用者。
  - **路由加固**：三条宿主路由（`state` / `fonts` / `preference`）此前没有做来源校验。平台的约定是每条路由先向 `connection` 服务要一次 `requestRejection`——它的 Host / Origin 围栏挡的正是 DNS 重绑定，而通过 `webServer` 注册的路由**不会**自动继承这层。现在三条都问了；同时请求体上限 64 KB（超出即 413）、PUT 必须是 `application/json`（否则 415）、响应带 `cache-control: no-store`。桌面窗口的 `dsh-app://` 来源无法被平台比较（它只认 http(s)），按「非 Web 客户端」放行——否则会把自己的请求拒掉；Web 页面始终会被校验。`preference` 的 `/^[a-z0-9-]+$/` 白名单保留——那是挡住往 YAML 注入的根本。

- **0.9.22** — 两处都在「我们从来没设过那个 token」这一层，一行一个根因：

  - **卡片的字体**：genui 卡片里的每个元素都带 `tiny-` 类，而卡片库给它们写的是 `font-family: var(--tv-font-family)`；`--tv-font-family` 又和那 247 个 `--tv-color-*` 一起声明在卡片的 ID 级调色板块里（Helvetica / Arial / PingFang…）。所以 body 上的字体到卡片边界就断了——**继承永远输给一条显式声明**。现在字体覆盖同时把 `--tv-font-family` 写到卡片根节点上（`[id^="dsh-genui-card-"]` + `.tiny-card`，带 `!important`，与配色用的是同一套打法）。
  - **设置窗口的磨砂**：设置弹层的遮罩是 shell 自己的元素，它的样式是 `.mask { backdrop-filter: var(--dsw-mask-blur) }`，而 shell 把这个 token 的默认值定义成 **`none`**（`dsh-client-ui-theme` 的 `body{…}` 块，无 `!important`）。也就是说磨砂从来是「主题要自己填」的开关，填之前所有模态都是不带模糊的。我们以前只设了自家的 `--dwa-mask-blur`（那条只作用于插件自己画规则的元素），从来没碰过 shell 的这个。现在两份皮肤都写 `--dsw-mask-blur: blur(12px) saturate(1.1)`，一并覆盖设置窗口、快捷键弹窗等所有用标准遮罩的模态——不需要再靠 JS 去给元素打标记。
  - 顺带把这两件事固化成构建期断言：皮肤缺 `--dsw-mask-blur` 就构建失败；字体覆盖里没有卡片根选择器或 `--tv-font-family` 也构建失败。
  - 诊断新增 `cardFont`：把卡片根节点上的 `--tv-font-family` 与某个子元素实际算出的 `font-family` 一起回报（形如 `LXGW WenKai Mono, … => LXGW WenKai Mono, …`）。如果它显示 `(unset)`，说明库自带的 Helvetica 还在生效、覆盖没到卡片——这样「字体变没变」不必靠肉眼判断。

- **0.9.21** — 补回诊断字段 `masks`：`report()` 的负载里少写了 `masks: maskCount`（早前插入调试字段时的编辑事故），所以快照里只看到 `maskDebug`、看不到计数。纯诊断修复，不影响渲染。

- **0.9.20** — 修 `fontCount: 0`：字体扫描原先只在**设置行挂载时**才跑（写在 `useEffect` 里），所以只要没打开过设置窗口，诊断就一直显示 `builtin/0`——字体其实没问题，只是「量」从未发生。现在在插件激活时**主动扫一次**并缓存结果（`systemFontCache`），设置行直接用缓存，诊断首个快照即给出真实数字。实测宿主路由 `GET /dark-acrylic/fonts` 正常：**370 个字体、其中 37 个判为等宽**。

- **0.9.19** — 清掉死代码：`SHADOW_HOST_BRIDGE_ENABLED` 与 `armShadowHosts()` 删除（探针已证明卡片是普通光 DOM 元素 `shadow=false`，该函数从未真正执行）。客户端 bundle 因此少了一段永远不会运行的分支，诊断字段 `shadowHosts` 一并移除。

- **0.9.12–0.9.15** — 卡片配色排查（三次尝试 + 一次回滚 + 一支探针）：影子宿主回填（被探针证伪：卡片 `shadow=false`）、元素级类规则（输给库的 ID 选择器）、按需回滚止血、新增 `cardRules` 诊断。**结论：卡片库用 `#dsh-genui-card-N` 注入调色板，特异性 (1,0,0)，任何类规则都赢不了。**
- **0.9.16** — 按探针结论修：桥接同时挂 `[id^="dsh-genui-card-"]`，每条声明加 `!important`（ID 规则无法压过 `!important`）。
- **0.9.17** — 改按「不要背景」处理：卡片容器级 token 全部设为 `transparent`，并清除卡片根的 `background-color` / `background-image`，直接透出页面材质场；文字 / 边框 / 控件 / 代码块 token 保持原值，确保卡片内仍可读。
- **0.9.18** — review 收尾：① 桥接选择器从全局 `[class*="tiny-"]` **收窄到卡片子树**（否则卡片外的 tooltip / popover / 下拉也会被改成透明）；② `probeCardSurfaces` / `probeCardRules` 加缓存，避免每次 DOM 变动触发 rearm 时都遍历全部样式表规则。

- **0.9.11** — 卡片库桥接补全：tiny-vue 一共读取 **247 个** `--tv-color-*` 名称，0.9.10 只补到 60 个，剩下的按钮动作族（`act-*` 105 个）、边框（`border-*` 32）、反色文字（`text-inverse` 25）、空数据（`no-data-*` 22）、状态图标（`icon-*` / `error/warn/success-icon`）仍会退回库默认值——这就是「别的元素还不统一」。现在按族生成整表：**249 条**桥接覆盖它读到的全部名称，取值一律指向我们的别名 token（品牌色 / 三层表面 / 边框 / 标签 / 状态色），两套皮肤自动同步；token 总数 221 → **410**，悬空引用 0。

- **0.9.10** — 修 QA 卡片（genui / tiny-vue）底色不统一：卡片库把整张调色板声明在 `:root` 上，并把 `--tv-color-*` 全部映射到它自己的基础色，**我们只桥接了 22 个**。于是卡体用的 `--tv-color-bg`、嵌套面用的 `bg-secondary` / `bg-primary` / `bg-4` / `bg-header` 等全部退回库的默认值——亮色是纯白 `#fff`、暗色是中性灰（截图里 `#ffffff` 与 `#1a1a1a` / `#262626` 正是它们），与我们的蓝调表面完全不同，这就是「QA 框效果不统一」。现在桥接扩到 **60 条**（bg 面 / 交互 / 文字 / 图标 / 边框 / 状态），并补上卡片库还会要的 `--dsw-alias-state-error-tertiary`。桥接值仍指向我们自己的别名 token，所以两套皮肤自动同步；token 总数 182 → **221**。

- **0.9.9** — 修设置窗口的磨砂背景：0.2.1 的设置窗口是「portal overlay（`role=presentation`）+ `.mask` 兄弟 + 面板（`role=dialog` `aria-modal` `data-shortcut-modal`）」结构。两处改动：① 对话框选择器扩充为 `[role="dialog"]` / `dialog` / `[aria-modal="true"]` / `[data-shortcut-modal]`，角色被改名也不至于失配；② 找遮罩时**优先取类名含 mask/backdrop/scrim 的兄弟**，而不是父级 overlay——把 `backdrop-filter` 加在父级会让它成为 fixed 面板的包含块，面板可能被重新定位，而且真正被模糊的是遮罩而不是对话框背后。另：面板一个都没匹配上时，诊断会把候选节点（类名/尺寸/role/aria-modal）写进 `panelDebug`，下次「磨砂没了」能直接定位。

- **0.9.8** — 把「背景」找回来：材质强度 30% → **38%**（亮色 24% → 30%）、色斑放大、底层渐变掺 10% 主色相；同时把遮住它的大面积表面降回 **0.32–0.48**（上两版一路抬到 0.49–0.58，几乎把材质场盖没了）。地色保持 root 0.84 / 画布 72%。实测：组合后 8.0–10.4:1，材质最亮处直接压字 4.57:1，叠加表面后最差 5.50:1；亮色一仍其旧。硬下限 0.32，「单独过白底 < 1.6:1 且 alpha < 0.32」判为洞，组合后 < 6:1 同样拦截。

- **0.9.7** — 再退半档：降级路径目标 2.5:1 → **2.0:1**、alpha 下限 0.42 → **0.36**；地色也软一档（root 0.90 → **0.84**、画布 80% → **72%**）。暗色画布 0.56 → **0.49**、层 1 0.54 → **0.47**、层 2 0.62 → **0.54**、层 3 0.67 → **0.58**；菜单（0.62）与浮层（0.60）原值仍达标，保持不动；亮色依旧未改。组合后对比度 7.8–10.6:1，仍然稳稳可读。守卫常量同步改为 0.36 / 2.0。

- **0.9.6** — 退半档：把「每个表面单独过白底 4.5:1」改回**两道口径**——正常路径靠地色（root 0.90 → 画布 0.80）保证组合后 10:1 左右，降级路径只要求表面「不是一个洞」（2.5:1 或 alpha ≥ 0.42）。暗色画布 0.73 → **0.56**、层 1 0.71 → **0.54**、层 2 0.81 → **0.62**、层 3 0.87 → **0.67**，菜单与浮层因为原值已达标**保持不变**；亮色完全不动。构建守卫同步改成两道判定，且常量独立于 `theme.mjs`——否则调小旋钮会顺手把守卫关掉（第一版实测就这样放过了 0.10）。

- **0.9.5** — 可读性下限：表面 alpha 改为**按对比度求解**。桌面窗口是白的，材质层一旦没画上，浅色文字压在 10% 不透明的暗面上只有 1.3:1 —— 这正是「界面发虚」的来源。现在每个承载文字的表面都会在白底上合成，并要求 `--dsw-alias-label-primary` 达到 4.5:1（WCAG AA），不达标就提高 alpha：暗色画布 0.10 → **0.73**、层 1 0.08 → **0.71**、层 2 0.18 → **0.81**、层 3 0.24 → **0.87**、菜单/浮层 0.60 → **0.74**；亮色本就 7.4–8.9:1，保持不变。同时 `--dwa-root-base` 不再用 `transparent`（暗色改为 96% 地色），CSS 里的兜底色也从 `transparent` 换成实色，**任何一层都不可能全透明**。构建新增守卫：写文件前逐 token 验算，低于 4.5:1 直接 `exit 1` 并列出违规项（已做反向测试：把上限压到 0.30 时构建如实失败）。 控件也不再是透明洞：字体选择器的收起态与搜索框分别改用 `--dsw-specific-input-major` 与 `--dsw-alias-bg-layer-1`；仅保留幽灵按钮的透明填充（它有边框，且位于已知表面上）。

- **0.9.4** — 适配 DSH 0.2.1-rc.2：`dsh-client-*` 的 peer 范围改为并集 `^0.2.0-rc.1 || ^0.2.1-rc.2`（两条线都接受）；从 peer 与 `dsh.client.inject` 中**移除** `@deepseek-ai/dsh-client-store`——它随运行时打包（客户端仍 `require`，实测内置客户端代码也在用），但不在共享包清单里，声明成 peer 只会在升级后被误判为「未知包」。运行期行为未变。
- **0.9.3** — 撤掉卡片正文上的 `overflow-x: auto`：把它当滚动容器会给绝对定位子元素一个 0 高度视口，「卡片空白」正是这样产生的；改为只保留 `min-width: 0`，并新增 `CARD_CSS_ENABLED` 开关，需要时一键关掉整段卡片规则。同时记录「卡片渲染失效」的真实归因：那是 `dsh-genui` 在 DSH 升级后被拒绝加载（精确版本豁免按 DSH 版本记账，旧授权对新版本无效），与主题无关。
- **0.9.2** — 适配 DSH 0.2.0-rc.2（5 条 peer 全部复核通过）+ 「全透明」兜底：材质场此前只画在 `body::before` 上，一旦该伪元素不绘制（层叠上下文变化 / 节点被替换 / 滤镜被丢弃），而 `html` 底色在暗色下又是 `transparent`，页面背后就什么都没有，表现为**界面整体突然透明**。现在同一份材质同时画在 `body` 自身的 `background-image` 上，并配近不透明的 `--dwa-canvas-base`（暗色 88%），最坏情况是画布变朴素，而不是整个界面消失。诊断新增 `canvas` / `material`。
- **0.9.1** — 卡片宽度修复：卡片库用**类**而不是容器决定宽度（`.tiny-card.tiny-card--large-width{width:var(--tv-Card-large-width)}`，而该变量在 `.tiny-card` 自身上声明为 `4px × 144 = 576px`），因此未写 `auto-width` 的卡片只占半行。现用选择器中和四个宽度类（`width: auto; max-width: 100%`）。规则放在基础样式里，与亚克力层无关。

- **0.9.0** — 兼容 DSH 0.2.0-rc.1：peer 依赖升级到 `@deepseek-ai/dsh-client-* ^0.2.0-rc.1` 与
  `@deepseek-ai/cordis ^4.0.4`；移除已下线的 `@deepseek-ai/dsh-client-runtime`，客户端模块依赖改为
  声明实际提供所需服务的包（store / locale / ui-theme / ui-settings-general）。运行期 API 未变，
  无需改动任何插件代码——仅元数据对齐。
- **0.8.6** — 偏好落盘 + 静默重置侦测：主题选择写入 profile 补丁层的 ui-theme 配置（与原生主题
  选择同一落点），跨重启不丢；但 shell 的 ui-theme 配置是**会话启动时组合一次**的快照，运行期
  写补丁文件不会进入运行中的会话——切换模型 / 思考强度、开关设置菜单等任意设置变更触发重建时，
  它重放的是会话快照（经我们界面选主题时从未进过快照的 `system`），把运行时偏好重置回去（已验证：
  重置从不写补丁文件）。因此每层重建都需要当场应答：DOM 突变观察者（250ms 去抖 + 廉价预检后直接
  heal，无二次去抖）在突变落定瞬间恢复，每次 chrome 同步时重新锚定到当前根元素（防止整树替换后
  观察者挂在已分离节点上静默死亡），pointerdown 监听覆盖不改变 DOM 的重置；收到重置签名
  `theme/change('system')` 时**立即重断言**（否则用户每次改设置都要看 1.5 秒默认主题），随后的
  1.5s / 3.5s 两拍经 `GET /dark-acrylic/preference` 回读补丁层判定：层值仍等于已存选择即为重置，
  继续恢复并回写补丁层加固；层值已是 `system` 即为用户在原生界面真选默认（原生选择会持久化进补丁层，
  fontSize 同块可证），镜像并让位（重新应用 system）。经我们设置行选「默认」先持久化后发事件，
  不会被误反击。诊断新增 `heals` 计数与 `layer` 落盘状态（设置行同时显示 `heals`）。
- **0.8.5** — 对话框背景遮罩磨砂：弹窗背后压暗页面的遮罩现在挂 `backdrop-filter`（默认
  `blur(12px) saturate(1.1)`，可调 `--dwa-mask-blur`），透出磨砂主界面；原生 `<dialog>` 走
  `::backdrop`；诊断新增 `masks` / `maskDebug`，设置行显示 `masks`。
- **0.8.4** — 对话框磨砂修复：新增静态对话框兜底路径（模糊直接加在元素上，并先排除含 `position: fixed`
  后代的对话框）；诊断新增 `panelDebug` 与 `panels`，设置行也显示 `panels` / `fonts`。
- **0.8.3** — 文档：中英文双语 README（`README.md` / `README.en.md`）、`CITATION.cff` 与引用模板。
- **0.8.x** — 字体：改为列出本机可用的等宽字体（渲染进程探测 + 宿主目录扫描，含 NF / PL 变体）；
  自绘可搜索下拉替代原生 select（原生弹层滚不动）；卡片与表格桥接 tiny-vue 调色板；
  原生控件 `color-scheme` 随主题。
- **0.7.x** — 字体输入框 → 下拉菜单（仅等宽）；宿主新增 `/dark-acrylic/fonts` 路由。
- **0.6.x** — 亮色盘整体提亮、降饱和、文字加深；侧栏与画布同源消除竖向色差；颗粒改为无方向均匀纹理
  并按主题分设强度；对话框改为真正的磨砂面板（25% 透明 + 30px 模糊）。
- **0.5.x** — 静态磨砂纹理（供无法模糊的侧栏使用）、对话框几何判定试验与相应收紧、
  `frost` / `frostTargets` 诊断。
- **0.4.x** — 材质底层（柔和色场）解决「没有东西可模糊」；色场强度与预模糊调优；
  菜单材质半径与 chrome 层解耦。
- **0.3.x** — 按「用主题的方式实现」重做：两套真实皮肤 + 设置行（主题 / 字体）+ 亚克力层；
  分阶段启用定位故障面；安全模式加固（不透明页面基色、可读性优先 alpha、失败隔离、构建期校验）。
- **0.1.0 - 0.2.x** — 早期版本：皮肤注册、设置行、持久开关、透明度档位与相应回归修复。

## 引用与许可

### 引用本项目

本项目的正式名称、版本与 URL：

| 字段 | 值                                                |
| ---- | ------------------------------------------------- |
| 名称 | dsh-desktop-acrylic                               |
| 副题 | Tokyo Night themes for DeepSeek Harness Desktop   |
| 作者 | LeoLee0097                                        |
| 版本 | 0.8.6                                             |
| 年份 | 2026                                              |
| 仓库 | https://github.com/LeoLee0097/dsh-desktop-acrylic |
| 许可 | MIT                                               |

**BibTeX（推荐，适用于 LaTeX / Zotero / JabRef）**

```bibtex
@software{leolee0097_dsh_desktop_acrylic_2026,
  author       = {LeoLee0097},
  title        = {{dsh-desktop-acrylic}: Acrylic {Tokyo} Night style themes for {DeepSeek} {Harness} Desktop},
  year         = {2026},
  version      = {0.8.6},
  license      = {MIT},
  url          = {https://github.com/LeoLee0097/dsh-desktop-acrylic},
  note         = {Dark and light themes, acrylic panels, monospace font picker}
}
```

**GB/T 7714-2015（中文论文常用，电子资源 [EB/OL]）**

```text
LeoLee0097. dsh-desktop-acrylic: DeepSeek Harness Desktop 的 Tokyo Night 风格磨砂界面主题[EB/OL].
(2026-09-26)[2026-09-26]. https://github.com/LeoLee0097/dsh-desktop-acrylic.
```

**APA 7（计算机软件 [Computer software]）**

```text
LeoLee0097. (2026). dsh-desktop-acrylic: Acrylic Tokyo Night style themes for DeepSeek Harness Desktop
(Version 0.8.6) [Computer software]. https://github.com/LeoLee0097/dsh-desktop-acrylic
```

**MLA 9**

```text
LeoLee0097. "dsh-desktop-acrylic: Acrylic Tokyo Night Style Themes for DeepSeek Harness Desktop." GitHub, 2026,
github.com/LeoLee0097/dsh-desktop-acrylic. Accessed 26 Sept. 2026.
```

**纯文本（README、博客、演示稿末尾一类场合）**

```text
dsh-desktop-acrylic — Acrylic Tokyo Night style themes for DeepSeek Harness Desktop, by LeoLee0097 (MIT).
https://github.com/LeoLee0097/dsh-desktop-acrylic
```

引用日期请替换为你实际访问的日期；版本号随发布更新。机器可读版本见 [`CITATION.cff`](CITATION.cff)。

### 致谢与上游归属

配色灵感与色值来源为 **Tokyo Night**（作者 enkia），本项目对亮色盘做了提亮与降饱和处理，
并新增了面板、纹理与桥接层：

```text
enkia. Tokyo Night[EB/OL]. https://github.com/enkia/tokyo-night-vscode-theme.
```

如果你同时需要使用上游配色，请一并向其致谢；上游与本项目均为 MIT 许可。

## License

MIT —— 见 [LICENSE](LICENSE)。
