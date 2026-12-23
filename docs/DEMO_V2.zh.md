# Cedar & Sage — Paramood 2.0 演示

[English](DEMO_V2.md) · [Русский](DEMO_V2.ru.md) · [Deutsch](DEMO_V2.de.md) · [Français](DEMO_V2.fr.md) · **简体中文** · [变体工作流程](VARIANTS_V2.zh.md)

我们在 macOS 上的 Fusion 2706.1.17 中重新打开了 [2.0 演示导出文件](../examples/cedar-sage-v2/Cedar-Sage-Paramood-2-review.f3d)，并通过从源代码加载的面板应用了其中的三个变体。全部 11 列均已成功解析。仓库中原有的 [Cedar & Sage 文件](../examples/cedar-sage/Cedar-Sage-Paramood.f3d) 是 1.x 示例，其中保存的变体不会出现在 2.0 中。体验 2.0 时请使用上面链接的演示导出文件。

## 浏览变体表

在 Paramood 运行时，用 Fusion 打开已经验证的 2.0 演示文件。打开变体切换菜单，在顶部选择**编辑变体**。模型中的变体共用同一组配置项，每个变体为一行，每个选中的参数或时间轴特征为一列。特征勾选时为**已启用**，取消勾选时为**已抑制**。

示例模型包含以下已保存的表达式和特征状态。模型所有者确认 Compact 的托盘宽度是 120 mm。

| 变体 | 托盘宽度 | 托盘深度 | 立柱高度 | 屋顶坡度 | 栖木特征 |
| --- | --- | --- | --- | --- | --- |
| Classic | 180 mm | 130 mm | 120 mm | 25 deg | 已启用 |
| Compact | 120 mm | 100 mm | 100 mm | 30 deg | 已抑制 |
| Garden | 220 mm | 160 mm | 150 mm | 20 deg | 已启用 |

每行的 `caption_variant` 存储对应的变体名称。六个已配置的栖木特征对应两个支撑件、落脚横杆及其圆润边缘。模型中的其他参数是全局参数。参数 `post=4` 未加入配置，它在演示中的用途尚未确定。

在顶部选择另一个变体即可应用，然后检查几何、说明文字和时间轴。如果要自行试验，可打开**编辑变体**，然后点击单元格修改表达式。点击**保存**之前，表格始终处于草稿状态。点击**取消**可在确认后丢弃更改。保存时会验证所有行，并应用发生更改的当前活动行。其余行会保存，但不会切换到这些变体。选择**无变体**会保留当前模型状态，不应用任何一行。编辑配置范围外的参数不会将其加入表中。

单元格编辑器支持 IntelliSense、`this`、相对编辑及受支持的参数创建和链接表达式。新的 CAD 参数只在保存时创建。主参数列表中的表格图标标记了受配置控制的参数。

<a name="variant-labels"></a>

## 喂鸟器上的变体标注

在 Fusion 浏览器中展开根设计的**草图**文件夹，然后点击 **Sketch32** 旁的可见性图标。草图文字由 `caption_variant` 控制，因此切换变体时，内侧后壁上的标注会随之变化。下列 Fusion 截图采用相同的观察角度。

![Cedar & Sage 托盘内侧后壁上的 Classic 草图标注](../assets/screenshots/2.5.0/classic-caption.jpg)

![Cedar & Sage 托盘内侧后壁上的 Compact 草图标注](../assets/screenshots/2.5.0/compact-caption.jpg)

![Cedar & Sage 托盘内侧后壁上的 Garden 草图标注](../assets/screenshots/2.5.0/garden-caption.jpg)

模型上显示 **Compact** 标注，旁边的变体表同时列出 **Classic**、**Compact** 和 **Garden** 保存的 `caption.variant` 值。点击图片可查看完整尺寸。

[![Fusion 显示喂鸟器内壁的 Compact 标注，右侧变体表列出三个变体的标注值](../assets/screenshots/2.5.0/palette-variant-table-caption.jpg)](../assets/screenshots/2.5.0/palette-variant-table-caption.jpg)

## 共享副本

下载链接中的 F3D 文件，在 Paramood 2.0 运行时用 Fusion 打开。请保存自己的副本用于试验。有效的表达式仍可能引起 Fusion 时间轴警告或错误，请在共享前检查模型。Paramood 在设计中保存自己的变体数据，无需 Autodesk Configuration API。此流程只涵盖 Paramood 的变体功能，Fusion Configurations 还有其他工作流程。

示例导出文件的 SHA-256 为 `853d7084c86c46380adfdaa9f442d410e5b262df4caea0eb4b75cf79bd37e639`。已在 macOS 上检查已安装软件包的部分界面功能，Windows 原生验证仍未完成。

![Classic 模型](../assets/screenshots/v2-review/classic.png)

![Compact 模型](../assets/screenshots/v2-review/compact.png)

![Garden 模型](../assets/screenshots/v2-review/garden.png)

这些图片截取自示例重新打开后的 Fusion 图形视图，展示的是模型本身。
