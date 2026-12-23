# Palette requirements

[Русская версия](PALETTE_REQUIREMENTS.ru.md) · [User guide](USER_GUIDE.md)

## Current interface

- Hybrid opens by default: the parameter list and shared bottom field remain visible; results, history, and preview open in a closable panel over the list.
- Separate Calculator and Parameter list views retain the shared input. Synchronization is automatic; the shared Refresh button was removed.
- From 640 px wide, Calculator and Parameter list align their input/results and parameter tree columns at the top. The tree has its own scroll area.
- Editable model parameters can be changed; driven sketch dimensions remain read-only. Inline Enter applies after internal validation; Escape cancels.
- The header contains model length units and variants. The variant editor uses the same hierarchy, including the coexistence of an independent parameter and a group of the same name.
- The main palette opens docked at the right of the Fusion canvas. **Settings** controls the background, tint, language, color scheme, default view, row density, and status bar.
- **Paramood-Cleanup** previews unused user parameters, protects dependencies, and can delete selected candidates after explicit confirmation.

## Historical requirements

### Interface clarification of 5 November 2026

> This section records decisions and implementation limits at the time. See the [README](../README.md) for current behavior and validation status.

These requirements replace conflicting provisions of the original `REQUIREMENTS.md`.

- One main `Paramood` palette contains a shared field: an expression without `=` is calculated, while assignments show a preview and are applied explicitly. Batches are separated by `;`.
- Default placement is the lower-left modeling area above Comments, as in the supplied image; if Fusion limits placement, use the nearest officially supported option and state the verified limits.
- The interface is vertically compact without losing information. IntelliSense is visually aligned with Fusion.
- Parameter Cleanup is a separate palette, initially closed. It opens from a button in the Paramood palette or a command next to Show Paramood in the top menu. Only analysis is available at this stage; deletion is blocked.
- Other requirements of the original specification remain, including model safety and the absence of parameter sorting.
- The name `Paramood` appears in the native Fusion title without duplicate branding inside.

## Structured parameter list — 5 November

- In a narrow palette, icon buttons switch between the main editor and list; the editor is shown by default. At widths from 640 px, both areas appear side by side and the buttons are hidden.
- The list shows user parameters before model parameters, preserving order within groups. Names with nonempty `_`-separated segments form a collapsible hierarchy as in IntelliSense. A chain indicates a discovered direct or indirect dependency of a model parameter on a user parameter.
- A user parameter is edited in the list through preview and explicit application with a document-snapshot check. At this stage, model-parameter editing is blocked by the existing adapter and requires separate validation; this is an implementation limitation, not a target requirement.
- Editing a user parameter opens by clicking its expression or edit icon in the row. In the two-column layout, the areas scroll independently.
- Clarification: the expression is changed in a compact inline field at the value; Enter applies, Escape cancels. Visible preview and separate buttons are unnecessary; validation and model snapshot remain inside the operation.
