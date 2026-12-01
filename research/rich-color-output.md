# Rich 的颜色输出能力（rich 15.0.0）

> 快照：2026-12-01，rich 15.0.0（PyPI 当时最新版），CPython 3.12.10，Windows 11（build 26300）。
> 资料性质：官方文档与源码属于一手资料；文中的「实测」是本人运行结果，会随版本和终端变化。实测通过 `Console.capture()` 读取 ANSI 码，验证的是 Rich 生成了什么，不代表终端最终渲染成什么颜色。

## TL;DR

- Rich 的颜色系统分四档：`standard`（16 色）、`256`（256 色）、`truecolor`（16,777,216 色）、`windows`（旧 Windows 控制台 16 色）；另有 `None` 直接关闭颜色。
- 颜色写法有五种：颜色名（如 `red`、`bright_red`、`grey50`）、`color(N)`（0–255）、`#RRGGBB`、`rgb(r,g,b)`、`default`。
- 不支持 3 位十六进制（`#f80`）、空格分隔的 `rgb(255 136 0)`、CSS 颜色名、`hsl()` 和透明度。
- `Console` 默认 `color_system="auto"`，按 TTY、`TERM`、`COLORTERM`、`NO_COLOR`、`FORCE_COLOR` 和 Windows 控制台 API 探测；探测结果不是“终端厂商”，而是“能用多少色”。
- 超出终端能力的颜色会自动降级：truecolor → 256 → 16；但 8-bit 颜色在 truecolor 终端上仍按 `38;5;n` 输出，不会被展开成 RGB。
- `NO_COLOR` 只去掉颜色，粗体、下划线等属性保留；`color_system=None` 和“输出到管道”才会连样式一起去掉。
- 一个大坑：同一个进程里混用不同 `color_system` 的 `Console`，样式对象会把第一次渲染的 ANSI 码缓存下来，后一个 Console 可能沿用错误的色码（15.0.0 实测）。

## 1. 四档颜色系统

Rich 用 `rich.color.ColorSystem` 这个 `IntEnum` 表示终端能力：

```python
from rich.color import ColorSystem

ColorSystem.STANDARD   # 1
ColorSystem.EIGHT_BIT  # 2
ColorSystem.TRUECOLOR  # 3
ColorSystem.WINDOWS    # 4
```

对应到 `Console` 的 `color_system` 参数：

| 取值 | 枚举 | 颜色数 | 前景 SGR 形式 | 典型场景 |
| --- | --- | ---: | --- | --- |
| `"standard"` | `STANDARD` | 16 | `30`–`37`、`90`–`97` | 基础终端、CI 日志 |
| `"256"` | `EIGHT_BIT` | 256 | `38;5;n` | `xterm-256color`、tmux |
| `"truecolor"` | `TRUECOLOR` | 16,777,216 | `38;2;r;g;b` | Windows Terminal、iTerm2、kitty |
| `"windows"` | `WINDOWS` | 16 | `30`–`37`、`90`–`97` | 未启用 VT 的旧 Windows 控制台 |
| `None` | — | 0 | 不输出颜色 | 明确不要颜色 |

背景色把前景前缀换成 `40`–`47` / `100`–`107`，或 `48;5;n`、`48;2;r;g;b`。注意 Rich 的 `standard` 档把亮色输出成 `90`–`97`，而不是“粗体 + 30–37”，两者在部分终端上观感略有差别。

`"windows"` 档不只换调色板：如果 Rich 判断当前是 legacy Windows 且写的是标准输出，它会走 `LegacyWindowsTerm` + Win32 控制台 API，而不是 ANSI 转义序列（`console.py` 的 `_check_buffer`）。

## 2. 颜色怎么写

### 2.1 `Color.parse()` 支持的语法

`rich.color.Color.parse()` 是颜色字符串的唯一入口，`Style` 解析和 console markup 最终都走它：

| 写法 | 示例 | `ColorType` | 说明 |
| --- | --- | --- | --- |
| 颜色名 | `red`、`bright_red`、`grey50` | `STANDARD` 或 `EIGHT_BIT` | 大小写不敏感，前后空白会去掉 |
| 256 色索引 | `color(196)` | 编号 < 16 为 `STANDARD`，否则 `EIGHT_BIT` | 编号必须 0–255 |
| 十六进制 | `#ff8800` | `TRUECOLOR` | 只接受 6 位，`#FF8800` 也可以 |
| RGB 函数 | `rgb(255,136,0)` | `TRUECOLOR` | 必须用逗号分隔，三个分量各自 ≤ 255 |
| 终端默认色 | `default` | `DEFAULT` | 前景发 `39`，背景发 `49` |

实测的失败写法：

| 输入 | 结果 |
| --- | --- |
| `#f80` | `ColorParseError: '#f80' is not a valid color` |
| `rgb(255 136 0)` | `ColorParseError: expected three components` |
| `rgb(300,0,0)` | `ColorParseError: color components must be <= 255` |
| `color(256)` | `ColorParseError: color number must be <= 255` |
| `none` | `ColorParseError`（`none` 只能作为整套 style 的“无样式”值） |

一个容易忽略的细节：`color(9)` 会被当成 `STANDARD`，实际输出 `91`；只有 `color(16)` 以上才走 `38;5;n`。也就是说 `color(N)` 的 N 小于 16 时，和直接写颜色名等价。

### 2.2 颜色名有多少

`rich.color.ANSI_COLOR_NAMES` 在 15.0.0 里有 **235 个键**，包含 `gray` / `grey` 两套拼写别名，覆盖 256 个索引中的 **203 个**。没有名字的索引（如 19、23、24、31）仍然可以用 `color(N)` 访问。

前 16 个是终端自己定义的“系统色”，具体 RGB 取决于终端主题，Rich 只在需要换算时用默认调色板近似：

| 名称 | 编号 | 前景 | 背景 |
| --- | ---: | --- | --- |
| `black` | 0 | `30` | `40` |
| `red` | 1 | `31` | `41` |
| `green` | 2 | `32` | `42` |
| `yellow` | 3 | `33` | `43` |
| `blue` | 4 | `34` | `44` |
| `magenta` | 5 | `35` | `45` |
| `cyan` | 6 | `36` | `46` |
| `white` | 7 | `37` | `47` |
| `bright_black` | 8 | `90` | `100` |
| `bright_red` | 9 | `91` | `101` |
| `bright_green` | 10 | `92` | `102` |
| `bright_yellow` | 11 | `93` | `103` |
| `bright_blue` | 12 | `94` | `104` |
| `bright_magenta` | 13 | `95` | `105` |
| `bright_cyan` | 14 | `96` | `106` |
| `bright_white` | 15 | `97` | `107` |

16–231 是 6×6×6 色立方，232–255 是 24 级灰阶，和 xterm 的 256 色标准一致。

### 2.3 style 字符串

颜色通常不是单独用的，而是写在 style 字符串里，语法是“属性 + 前景色 + `on` 背景色 + `link`”：

```python
from rich.style import Style

Style.parse("bold bright_red on grey19")
Style.parse("not bold red")
Style.parse("link https://example.com underline")
Style.parse("on blue")          # 只设背景
```

- 属性包括 `bold`/`b`、`dim`/`d`、`italic`/`i`、`underline`/`u`、`blink`、`blink2`、`reverse`/`r`、`conceal`/`c`、`strike`/`s`、`underline2`/`uu`、`frame`、`encircle`、`overline`/`o`。
- `not` 用来显式关闭从上层继承的属性。
- 同一个 style 里写多个颜色时，后者覆盖前者；`on` 只能跟一个背景色。
- `link` 生成 OSC 8 超链接，不是颜色，但走同一套 style 解析。

### 2.4 console markup

`console.print()` 默认解析 markup，标签里的内容和 style 字符串同构：

```python
from rich.console import Console

console = Console()
console.print("[bold #ff8800]橙色加粗[/]")
console.print("[red on white]红字白底[/]")
console.print("[color(196)]256 色[/]")
console.print("[link=https://example.com]链接[/]")
console.print(r"\[这不是标签]")   # 反斜杠转义
```

`[link=https://example.com]` 和 `[link https://example.com]` 在 15.0.0 都能解析；文档示例用的是前者。嵌套标签会叠加属性，关闭用 `[/]` 或 `[/bold]`。

### 2.5 `Color` 对象

除了字符串，也可以直接构造：

```python
from rich.color import Color
from rich.color_triplet import ColorTriplet

Color.from_ansi(196)                  # 256 色索引
Color.from_rgb(255, 136, 0)           # 三个 0–255 分量
Color.from_triplet(ColorTriplet(255, 136, 0))
Color.parse("#ff8800").get_truecolor()  # 换算成 RGB
```

`get_truecolor()` 会把颜色名、256 色索引、Windows 调色板颜色统一换算成 RGB 三元组；需要自己算渐变色、导出图片或做颜色比较时用得上。

### 2.6 用 Theme 定义语义色

`Theme` 可以把业务语义映射到颜色，避免在代码里散落色值：

```python
from rich.console import Console
from rich.theme import Theme

theme = Theme({
    "brand": "#ff8800",
    "alert": "bold bright_red on black",
})
console = Console(theme=theme)
console.print("[brand]品牌色[/] [alert]警告[/]")
```

实测 `[brand]` 在 truecolor 下输出 `\x1b[38;2;255;136;0m`，`[alert]` 输出 `\x1b[1;91;40m`。Theme 的名称也可以来自配置文件（`Theme.from_file()`），适合把配色从代码里抽出去。

## 3. 自动检测：`color_system="auto"` 到底看什么

`Console._detect_color_system()` 的判定顺序（源码 15.0.0）：

| 条件 | 结果 |
| --- | --- |
| Jupyter | `TRUECOLOR` |
| 不是 TTY，或 `TERM` 为 `dumb` / `unknown` | `None`（无色） |
| Windows 且 legacy（未启用 VT） | `WINDOWS` |
| Windows 且启用 VT，系统 build ≥ 15063 | `TRUECOLOR` |
| Windows 且启用 VT，但 build 较旧 | `EIGHT_BIT` |
| 非 Windows，`COLORTERM` 为 `truecolor` / `24bit` | `TRUECOLOR` |
| 非 Windows，`TERM` 以 `-256color` 或 `-kitty` 结尾 | `EIGHT_BIT` |
| 非 Windows，其他情况 | `STANDARD` |

几个值得注意的点：

- **Windows 的颜色系统判定不看 `TERM` / `COLORTERM`。** 代码在 `if WINDOWS:` 分支里直接返回，用控制台 API 判断 VT 和 truecolor；只有 `TERM=dumb|unknown` 会在更早的分支把颜色关掉。
- **`xterm-kitty` 只给 256 色。** `_TERM_COLORS` 把 `-kitty` 映射到 `EIGHT_BIT`；想要 truecolor 还得设 `COLORTERM=truecolor`（非 Windows）。
- **`xterm-direct` 不会被识别成 truecolor。** 后缀 `direct` 不在映射表里，会落到 `STANDARD`，除非 `COLORTERM` 明确写了 truecolor。
- **Jupyter 固定 `TRUECOLOR`**，但 `is_terminal` 为 False，走 Jupyter 自己的显示通道。

### 3.1 环境变量

| 变量 | 行为 |
| --- | --- |
| `NO_COLOR`（非空） | 去掉所有颜色，保留粗体、下划线等属性；优先级高于 `FORCE_COLOR` |
| `FORCE_COLOR`（非空） | 让 `is_terminal` 返回 True，即使输出到管道 |
| `FORCE_COLOR=""` | 不生效（空字符串不算） |
| `TTY_COMPATIBLE=1` / `0` | 强制认为终端兼容 / 不兼容 |
| `TTY_INTERACTIVE=1` / `0` | 强制开 / 关进度条等动画 |
| `TERM=dumb` / `unknown` | 关闭颜色和部分光标功能 |

官方文档写的是“`FORCE_COLOR` 非空时，无论 `TERM` 是什么都会启用颜色”。但 15.0.0 的 `_detect_color_system()` 先判断 `is_dumb_terminal`，再判断平台和 `COLORTERM`，所以 `TERM=dumb` + `FORCE_COLOR=1` 实测仍然无色（`Console(_environ={...}, force_terminal=True).color_system` 为 `None`）。CI 里如果基础镜像把 `TERM` 设成 `dumb`，只设 `FORCE_COLOR` 不够，还要把 `TERM` 改成正常值，例如 `xterm-256color`。

### 3.2 手动指定

```python
Console(color_system="truecolor")   # 强制 truecolor
Console(color_system="256")         # 强制 256 色
Console(color_system=None)          # 完全关闭颜色
```

官方文档对此有明确警告：**设得比终端实际能力高，文字可能看不清**。库代码最好不要硬编码，交给 `auto`；只有测试和确实知道目标环境的 CLI 才手动指定。

## 4. 颜色降级

终端能力不足时，Rich 不是简单丢弃颜色，而是尽量找近似色。`Color.downgrade(system)` 的规则：

- 颜色类型已经是目标系统，或颜色是 `DEFAULT`，原样返回。
- truecolor → 256：
  - 先转 HLS；饱和度 < 0.15 视为灰度，按亮度映射到 16、231 或 232–255 的灰阶。
  - 否则把 R/G/B 分别映射到 0–5 的六档，再算 `16 + 36*r + 6*g + b`。
- truecolor / 256 → 16：用加权 RGB 距离在 `STANDARD_PALETTE` 里找最近色。
- truecolor / 256 → Windows：在 `WINDOWS_PALETTE` 里找最近色；索引 < 16 的直接保留。

实测几个换算：

| 输入 | 256 色索引 | 16 色索引 | Windows 索引 |
| --- | ---: | ---: | ---: |
| `#ff8800` | 208 | 9（亮红） | 3 |
| `#123456` | 23 | 8（亮黑） | 0 |
| `#e91e63` | 161 | 9（亮红） | 9 |
| `#808080` | 244 | 7（白） | 8 |
| `#ffffff` | 231 | 15（亮白） | 15 |

两个反直觉的结果：

- `#808080` 降到 16 色会变成 7 号“白”，不是 8 号“亮黑”。原因是 `STANDARD_PALETTE` 里 7 号是 `(170,170,170)`、8 号是 `(85,85,85)`，128 灰到两者的加权距离非常接近，7 号刚好更近。
- **8-bit 不会升级。** `color(208)` 在 truecolor 终端上仍然输出 `38;5;208`，不会展开成 `38;2;...`。只有 truecolor 才会被降级，低阶颜色不会被“升采样”。

## 5. 什么时候真的没有颜色

三种“关闭”方式效果不同：

| 方式 | 颜色 | 粗体/下划线等属性 | 典型用途 |
| --- | --- | --- | --- |
| `NO_COLOR=1` 或 `Console(no_color=True)` | 去掉 | 保留 | 尊重用户偏好 |
| `Console(color_system=None)` | 去掉 | 去掉 | 纯文本输出 |
| 输出到管道 / 文件（非 TTY） | 去掉 | 去掉 | 日志重定向 |

实测 `Console(force_terminal=True, no_color=True, color_system="truecolor")` 打印 `[bold red on blue]X[/]`，得到 `\x1b[1mX\x1b[0m`：颜色没了，粗体还在。这正是 `NO_COLOR` 规范想要的行为。

反过来，如果确实要把 ANSI 码写进文件或管道，需要 `force_terminal=True`；否则 Rich 会认为对面不是终端，直接输出纯文本。

## 6. 常见坑

1. **在同一个进程里混用多种 `color_system`。** `Style._make_ansi_codes()` 会把结果缓存在 `Style._ansi` 上，而 `Style.parse()` 本身也是 `lru_cache`。先渲染的 Console 决定了该 style 的色码，后一个 Console 会直接复用。15.0.0 实测：先往 `color_system="256"` 的 Console 打印 `rgb(255,136,0)`，再往 truecolor Console 打印同一个 style，第二个仍然输出 `38;5;208` 而不是 `38;2;255;136;0`。规避方式是“一个进程一个 color_system”，或者在不同子进程里测不同终端能力。
2. **把 `color_system` 设得过高。** 文档明确警告可能不可读；在 16 色终端上写 `#ff8800` 只会得到最近的亮红。
3. **`rgb()` 里加空格。** `rgb(255 136 0)` 不合法，必须写逗号。
4. **用 3 位十六进制。** `#f80` 不合法，只能写 `#ff8800`。
5. **以为 `color(9)` 是 256 色。** 小于 16 的索引会被归为 `STANDARD`。
6. **`NO_COLOR` 不等于“无样式”。** 它只去颜色；要完全无样式请用 `color_system=None` 或输出到非 TTY。
7. **`FORCE_COLOR` 不能救 `TERM=dumb`。** 见 3.1 的实测。
8. **Windows 上 `COLORTERM` 无效。** 判断走控制台 API；在无 VT 的环境（包括某些被重定向的 stdout）里，`force_terminal=True` 也可能得到 `"windows"` 而不是 `"truecolor"`。
9. **markup 里的 `[` 要转义。** 普通文本中的 `[` 写成 `\[`，否则会被当成标签开头。
10. **`console.print` 的默认高亮会改颜色。** Rich 默认开启 `highlight=True`，会对数字、URL、repr 等自动着色；不想要就设 `highlight=False`。

## 7. 实践建议

- 应用程序只创建一个 `Console()`，不要按模块各建一个；库代码不要传 `color_system`，让宿主决定。
- 需要品牌色时用 `Theme` 定义语义名，业务代码只写 `[brand]`，换配色时只改一处。
- 测试断言 ANSI 时固定 `force_terminal=True`、`color_system="truecolor"`（或 `"256"`）、`width`，并用 `Console(file=StringIO())` 或 `capture()`；不要在同一个测试进程里换 color system 做对照。
- CLI 要尊重 `NO_COLOR`；不要自己读环境变量覆盖 Rich 的默认行为。
- 面向旧 Windows 控制台时接受 16 色降级，或提示用户改用 Windows Terminal；不要假设 `COLORTERM` 一定存在。
- 需要把颜色导出到网页/图片时，用 `record=True` 加 `export_html()` / `export_svg()`；这两条路径按 truecolor / CSS 输出，和终端降级是两套逻辑。

## 8. 参考

- Rich 官方文档，Console API / Color systems：<https://rich.readthedocs.io/en/stable/console.html>（访问于 2026-12-01）
- Rich 官方文档，Rich Text：<https://rich.readthedocs.io/en/stable/text.html>（访问于 2026-12-01）
- Rich 官方文档，Console Markup：<https://rich.readthedocs.io/en/stable/markup.html>（访问于 2026-12-01）
- Rich 官方文档，Standard Colors 附录：<https://rich.readthedocs.io/en/stable/appendix/colors.html>（访问于 2026-12-01）
- 源码 `rich/color.py`（`ColorSystem`、`Color.parse`、`downgrade`）：<https://github.com/Textualize/rich/blob/master/rich/color.py>（访问于 2026-12-01）
- 源码 `rich/console.py`（`_detect_color_system`、`is_terminal`、`_render_buffer`）：<https://github.com/Textualize/rich/blob/master/rich/console.py>（访问于 2026-12-01）
- 源码 `rich/style.py`（`Style.parse`、`_make_ansi_codes`、`render`）：<https://github.com/Textualize/rich/blob/master/rich/style.py>（访问于 2026-12-01）
- PyPI `rich` 项目页（版本快照 15.0.0）：<https://pypi.org/project/rich/>（访问于 2026-12-01）
