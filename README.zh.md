<h1 align="center">Paramood — Autodesk Fusion 参数管理器</h1>
<p align="center">
  <strong>度量守护者。每个尺寸都有其用途。</strong><br>
  在 Autodesk Fusion 中编辑参数、公式和模型变体，同时保持设计可见。
</p>

<p align="center"><img src="assets/paramood-icon.png" alt="Paramood 图标，带有参数滑块的智者" width="160"></p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <strong>简体中文</strong> ·
  <a href="https://github.com/4FusionLab/Paramood/releases">下载</a> ·
  <a href="https://github.com/4FusionLab/Paramood/issues">问题与反馈</a>
</p>

<p align="center">
  <a href="https://github.com/4FusionLab/Paramood/actions/workflows/ci.yml"><img src="https://github.com/4FusionLab/Paramood/actions/workflows/ci.yml/badge.svg" alt="持续集成状态"></a>
</p>

## 在模型保持可见时管理 Fusion 参数

Paramood 是 **Autodesk Fusion**（原 Fusion 360）的附加模块。它将参数编辑器、计算器和可浏览的参数列表放在**同一个 Fusion 面板**中。设计保持可见，你可以创建或编辑用户参数、查看模型尺寸并输入公式。一次定义多个尺寸，查看预览后应用更改，无需为每次编辑打开 Fusion 的原生 Parameters 对话框。

Paramood 将**参数化 CAD 的精度与 IDE 的编辑效率**结合起来。它直接操作 Fusion 的参数，参数仍由 Fusion 管理。

**编辑前请注意。** 修改已配置的参数会自动更新活动变体。配置范围之外的参数仍对整个模型生效。选择 **Free** 可保留已保存的变体。即使后续 Fusion 特征计算失败，已应用的值也会保留。保存或分享配置前，请检查几何图形和时间轴。

> [!WARNING]
> **从 1.x 升级。** Paramood 2.0 使用独立的 `variants.v2` 存储。模型中已有的 `variants.v1` 记录会保留。若要在 2.0 中使用旧变体，请在新表中重新创建。2.0 的变体表只显示新版记录。

## 参数列表和输入区共用一个面板

默认的 **Hybrid** 视图始终显示参数列表，并将共用输入区固定在底部。计算结果、近期计算记录和赋值预览会在输入区上方的可关闭面板中显示。**Calculator** 和 **Parameter list** 也可以独立显示。切换视图会保留当前输入。

面板顶部显示当前设计、长度单位和活动变体，并与 Fusion 自动同步。

## Fusion 中的面板

组合视图把参数树和表达式输入区放在一起。输入时，IntelliSense 会建议模型参数。计算器使用这些参数的当前值求值。

<p align="center"><img src="assets/screenshots/2.5.0/palette-intellisense.jpg" alt="Paramood 面板中的参数补全和计算结果" width="360"></p>

面板宽度达到 640 px 时，**计算器**和**参数列表**视图会把输入区与结果放在左侧，独立滚动的参数树放在右侧。两列顶部对齐。

![Paramood 宽面板中并排显示的计算器和参数树](assets/screenshots/2.5.0/palette-wide.jpg)

一次输入多条赋值，在应用前比较当前值和新值。下图预览了对 Compact 变体的更改，模型仍保留原值。

<p align="center"><img src="assets/screenshots/2.5.0/palette-preview.jpg" alt="Paramood 在应用前预览两个参数的更改" width="360"></p>

从面板顶部切换已保存的变体，或打开变体表，对比并编辑已配置参数的表达式和受支持的特征状态。**Compact** 的托盘宽度是 120 mm。向右滚动可查看后续列。

<p align="center">
  <img src="assets/screenshots/2.5.0/palette-variants.jpg" alt="Paramood 变体选择器" width="360">
  <img src="assets/screenshots/2.5.0/palette-variant-table.jpg" alt="显示 Compact 尺寸的 Paramood 变体表" width="360">
</p>

Cedar & Sage 示例模型的 Compact 配置如下图所示。[对比模型上的变体标注](docs/DEMO_V2.zh.md#variant-labels)。

![Fusion 中 Cedar & Sage 后壁的 Compact 标注与 caption.variant 单元格](assets/screenshots/2.5.0/palette-variant-table-caption.jpg)

面板首次打开时宽 425 px，重新打开会保留尺寸。点击齿轮进入**设置**，可选择背景预设、色调、语言、颜色主题和状态栏。新安装默认使用**高透明度**。

<p align="center"><img src="assets/screenshots/2.5.0/palette-settings.jpg" alt="Paramood 设置中的面板背景和状态栏选项" width="425"></p>

界面截图来自 macOS 版 Fusion 中安装的 Paramood 面板。

## 功能

从 GitHub Releases 下载[最新版本](https://github.com/4FusionLab/Paramood/releases/latest)。

| 类别 | 功能 |
| --- | --- |
| **快速输入** | 在同一输入区计算表达式或给参数赋值。直接计算不含 `=` 的表达式。赋值会先打开预览，点击 **Apply parameters** 后才写入。 |
| **批量参数** | 用分号分隔定义，批量创建和更新参数。保留公式引用，并展开包含新建参数的组。 |
| **IntelliSense** | CodeMirror 补全支持参数、虚拟路径、全部 26 个 Fusion 函数和 4 个常量。支持嵌套函数签名提示、高亮当前参数和诊断。[表达式参考](docs/EXPRESSION_REFERENCE.zh.md)。 |
| **参数浏览** | 按装配结构、嵌套组件和时间轴中的创建操作浏览模型参数。在两棵参数树中搜索名称、路径、表达式和注释，保留编辑器焦点和原来的滚动位置。 |
| **行内编辑** | 点击数值即可使用 IntelliSense 编辑。按 **Enter** 验证并应用，按 **Escape** 取消。 |
| **命名和依赖** | 点击可编辑参数的名称即可重命名。组重命名只改变当前层级的名称，所属的上级组保持不变。拖动参数名或组名可移动对应项。`20 (d_min)` 形式的数值会显示其表达式。草图从动尺寸以括号显示，为只读。 |
| **嵌套定义** | 点击命名用户参数或虚拟组旁的 **+** 可创建嵌套参数。例如，在 `box` 下输入 `width=4 mm` 会创建 `box_width`。 |
| **面板设置** | 可选择五种背景预设、色调、浅色或深色主题、五种语言、行间距、默认视图和状态栏模式。 |
| **查找引用** | 使用放大镜查找参数的直接和间接用途，逐级查看依赖参数，并定位到时间轴。虚线标记已确认未使用的用户参数。 |
| **编辑时创建** | 在可编辑的值中输入新名称、`name=25` 或 `-name/5=50` 等受支持的方程，创建并链接新参数。 |
| **删除参数** | 在 Fusion 允许的情况下从列表中删除单个参数。删除失败或不受支持时会显示错误。 |
| **模型同步** | 文档变化时刷新，在已知参数关联草图、特征或其他对象时显示标记。 |
| **原生表达式** | 支持物理单位、复合单位、按需求值的条件表达式、原生单位别名，以及预览和应用中的 `random()`。预览中的采样值用 `≈` 标记。 |
| **计算器** | 使用当前设计的参数求值，查看格式化结果，复用近期计算，并复制结果或表达式。 |
| **保存变体** | 在设计中保存覆盖整个模型的表格，记录参数表达式和受支持的特征状态。从面板顶部切换变体。 |
| **文本参数** | 支持带引号的文本、引用、拼接和受支持的条件表达式。列表显示计算结果，编辑时保留公式。 |
| **模型单位** | 在设计名称旁选择 `mm`、`cm`、`m`、`in` 或 `ft`，保留实际尺寸。 |

### 快速示例

在 Paramood 的输入区中输入以下定义。

```text
box.inner.size = 25mm; box.width = box.inner.size * 2
```

Paramood 会先显示定义供你确认。应用后，**Fusion 中的实际参数名**是 `box_inner_size` 和 `box_width`。点号是这些名称在 Paramood 中便于阅读的写法。Fusion 继续以通常的方式保存和计算参数表达式。

补全也使用虚拟层级。

| Fusion 参数 | Paramood 编辑器 |
| --- | --- |
| `box_size` | `box.size` |
| `box_wall_thickness` | `box.wall.thickness` |
| `box_width` | `box.width` |

输入 `b` 会优先显示 `box`。输入 `box.` 会将建议缩小到该组的成员。原有的下划线名称仍可使用。

其他受支持的输入示例如下。请分别输入，并省略行末的说明性注释。

```text
2 + 3                 # 计算结果，模型保持原样
width = 15mm          # 预览，然后创建或更新
width += 2mm          # 修改已有表达式
height = width / 2    # 保留参数依赖关系
```

### 编辑值时创建参数

点击参数树中可编辑的值。行内编辑器与主编辑器一样支持参数补全和带点的虚拟名称。

| 输入 | 结果 |
| --- | --- |
| `height` | 如果 `height` 已存在，则链接到它。如果尚未存在，则根据正在编辑的参数的当前值创建它并建立链接。 |
| `height=25` | 创建值为 25 的 `height` 并建立链接。无单位的数值使用正在编辑的参数的单位。 |
| `-height/5=50` | 创建 `height=-250`，并将当前参数的表达式设为 `-height/5`，求得以其单位表示的 50。 |

创建和链接会一起验证。方程求解支持一个新名称与数值或已有无量纲参数相乘或相除。若 Fusion 命令或草图编辑阻止事务，请先结束当前操作，再创建和链接参数。新定义会保留所有已有的同名参数。

## 保存和切换变体

1. 打开变体菜单，选择 **Create variant**，或点击顶部的 **Edit variants**。
2. 使用 **Configure** 选择整个模型共用的参数和时间轴特征。
3. 每行是一个变体，每列是一个参数或特征。点击数值可编辑该变体的表达式。特征勾选时为 **Enabled**，取消勾选时为 **Suppressed**。拖动手柄可调整参数和变体的顺序。已在 macOS 上的 Fusion 中验证鼠标拖动和保存后重新打开的顺序。
4. **Save** 保存整个表格并应用修改过的活动变体。其他变体会一并保存，当前选择保持不变。**Cancel** 可丢弃草稿，模型保持原样。

受变体控制的参数在主列表中带有一个小表格图标。范围之外的参数继续对全局生效，需要手动加入。**Free** 保留当前几何状态，编辑参数时会保留已保存的变体。切换器沿用原有的交互方式。

模型会独立保存第二版存储格式。1.x 变体记录会保留。请在新版变体表中重新创建要使用的旧变体。
原版 Cedar & Sage 1.x 示例使用旧格式。可打开独立的 [2.0 示例](docs/DEMO_V2.zh.md)，也可重新创建它的变体。
请参阅[变体表 2.0](docs/VARIANTS_V2.zh.md)，了解操作流程、验证情况和使用限制。

## 创建文本参数

直接输入带引号的值即可自动选用文本类型。

```text
caption = 'Body'
```

也可以用双引号，例如 `caption="Body"`。Paramood 会将它们转换为 Fusion 的单引号语法。引用和公式仍可编辑。

```text
label = caption + ' / ' + 'Compact'
```

条件表达式的示例是 `label=if(width<20 mm; 'Short'; 'Long')`，其中 `width` 是已有的长度参数。引号内的分号和等号属于文本内容。已有参数保留其数据类型。更多关于转义、单位、变体及使用限制的信息，请参阅[用户指南](docs/USER_GUIDE.zh.md)。

## 安装 Fusion 360 附加模块

1. 从 [Releases](https://github.com/4FusionLab/Paramood/releases) 下载最新的 **Paramood ZIP** 并解压。
2. 在 Autodesk Fusion 中打开 **Utilities → Scripts and Add-Ins → Add-Ins**。
3. 点击 **+**，选择解压后的 `Paramood` 文件夹，然后选择 **Paramood** 并点击 **Run**。
4. 启用 **Run on Startup**。Paramood 会以可停靠面板的形式打开。关闭后，可以使用工具栏上的 **Paramood** 命令重新打开。

安装包已包含编译好的前端，可直接在 Fusion 中安装。

## 兼容性与使用范围

- **平台。** 清单声明支持 Windows 和 macOS。自动化检查覆盖这两个平台和 Linux。已在 macOS 上的 Fusion 中进行交互测试，Windows 原生验证仍待完成。
- **范围。** 适用于活动的 Fusion 设计。支持用户参数和 Fusion 允许修改的模型参数。外部链接组件中的参数保持原样。
- **应用前验证。** 写入前会对照当前文档重新验证赋值预览。Fusion 会检查并计算原始数值公式，过期的预览会被拒绝。依赖随机数的预览值标记为采样值，应用时保留原公式。参数修改有效时，后续 Fusion 特征仍可能报错。出现时间轴错误或警告时，已应用的值和变体会保留。切换后请检查几何图形。
- **删除。** 单项删除遵守 Fusion 的限制。点击参数树搜索旁边的扫帚图标，查看未使用的用户参数。取消勾选需要保留的参数，其依赖项也会保留。收藏项、几何图形和已保存变体使用的参数受到保护。删除前需要确认和最新的模型快照，整个操作可通过一次 Fusion 撤销恢复。无法确认依赖关系时会阻止清理。
- **已知限制。** 原生表达式求值支持文档列出的 Fusion 函数、物理和复合单位以及随机表达式。带点的虚拟名称只在 Paramood 中用于浏览和编辑，Fusion 内部仍使用原生参数名称。

## 常见问题

### 可以在 Autodesk Fusion 中编辑用户参数和模型参数吗？

可以。Paramood 会列出用户参数和模型参数，且支持编辑 Fusion 允许修改的值。草图的从动尺寸用括号表示，为只读。

### 可以用公式引用其他参数吗？

可以。输入 `height=width/2` 等表达式可保留对 `width` 的依赖。编辑器会提供参数补全，预览会在应用赋值前进行检查。

### 附加模块可以在 Windows 和 macOS 上运行吗？

安装包声明支持 Windows 和 macOS，自动化检查也覆盖这两个平台。已在 macOS 上的 Fusion 中进行交互测试，Windows 原生验证仍待完成。

## 指南与发布说明

- [用户指南](docs/USER_GUIDE.zh.md)，介绍输入、单位、变体、文本和使用范围。
- [Fusion 表达式参考](docs/EXPRESSION_REFERENCE.zh.md)
- [变体表](docs/VARIANTS_V2.zh.md)
- [Cedar & Sage 2.0 示例](docs/DEMO_V2.zh.md)，包含喂鸟器模型和变体。
- [已发布版本](https://github.com/4FusionLab/Paramood/releases)，提供下载和发布说明。

## 从源代码构建

开发环境使用 **Node.js 22.12+** 和 Python，持续集成使用 **Python 3.14**。

```sh
cd frontend
npm ci
npm run lint
npm run format:check
npm test
npm run build
cd ..
python -m pip install pytest ruff==0.17.3
python -m ruff check Paramood scripts tests
python -m ruff format --check Paramood scripts tests
npm test
python -m pytest -q
python scripts/build_release.py
```

打包脚本会生成 `dist/Paramood-<version>.zip` 和对应的 `.sha256` 文件。GitVersion 根据标签和 Conventional Commits 计算发布版本。持续集成检查通过后，推送到 `main` 的运行时代码更改符合条件时会触发发布。仅修改文档的推送可以重试之前未完成的运行时发布，独立发布仍以运行时变更为依据。

**技术栈**包括 Fusion Python API、Preact、TypeScript、CodeMirror 6、Vite、Vitest 和 Pytest。

## 4FusionLab 项目

**[Perfora](https://github.com/4FusionLab/Perfora)** · **[Selectra](https://github.com/4FusionLab/Selectra)** · **[Ejix](https://github.com/4FusionLab/Ejix)** · **[RuEn](https://github.com/4FusionLab/RuEn)** · **[Planara](https://github.com/4FusionLab/Planara)**

Paramood 是 [4FusionLab](https://github.com/4FusionLab) 的独立项目。

## 许可证

Paramood 采用 [PolyForm Noncommercial License 1.0.0](LICENSE)。超出许可证允许范围的商业用途须与 4FusionLab 另行达成协议。第三方组件各自适用其许可证。

[验收结果与平台限制](docs/ACCEPTANCE.md)。
