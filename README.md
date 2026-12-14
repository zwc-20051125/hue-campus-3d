# 海口经济学院 · 三维场景合集

校园三维复原的静态合集：总平面立体沙盘、六张可旋转全景、东苑食堂一层的多轮模型迭代、南洋小街，以及配套的实地采集工具。

每个场景都是独立的单文件页面（少数多文件工程带同目录 `lib/` 或 `vendor/`），**不依赖后端、不请求外部资源**，克隆下来双击即可打开。

## 目录

```
index.html                门户页
scene/master-plan/        总平面 · 立体沙盘（生长动画 / 昼夜 / 功能分层）
scene/panorama/           六张可旋转全景（p1–p6 + 入口页）
scene/canteen-1f-space/   食堂一层 · 空间三维模型（02-1F 图还原，430 座）
scene/canteen-east-layer/ 东苑食堂 · 一层三维模型（构件分层 / 日照方位）
scene/canteen-east-1f/    东苑食堂 · 一层餐厅（构件拾取 / 出图）
scene/dongyuan-1f/        东苑学生餐厅 1F · 三维空间（DWG 提取 / 交互档口）
scene/dongyuan-dwg/       东苑食堂 · 一层（DWG 矢量重建，多文件工程）
scene/canteen-eastfull/   东苑学生餐厅 · 一层（480 座 / 19+1 档口 / 菜单）
scene/nanyang-street/     南洋小街 · 三维模型（实地采集表 + 参数化尺寸）
tool/survey-kit/          东苑食堂 · 数据采集工具（离线看板）
ref/scene-index/          三维场景案例索引（52 个入口）
lab/m4-racer/             M4 赛道 · 单文件三维赛车
lab/duizhang/             对掌 · 手势内力对决
```

## 来源对照

原始分享链接与本地目录一一对应，便于回溯：

| 原链接 | 本地目录 |
| --- | --- |
| `workbuddy.link/p/ZGpCVSNLOh5wFyX0XXDLWD` | `scene/master-plan/` |
| `workbuddy.link/p/2OsmeZb6ZUzNONFYXezj6m` | `scene/panorama/` |
| `workbuddy.link/p/lIm0UiGIky8NpXvTUrYXj4` | `scene/canteen-1f-space/` |
| `space/d/pRqzDHyjl2YC88h2HvReX1` | `scene/canteen-east-layer/` |
| `space/d/65XVX9ANTXgF4gaeDPbNU6` | `scene/canteen-east-1f/` |
| `space/d/lCKXyC8ns9vqw2LhTB8Sfe` | `scene/dongyuan-1f/` |
| `space/d/dhli5gVghucUeEqjtcNyVq` | `scene/dongyuan-dwg/` |
| `space/d/BZhiwtgOnbLDi69tTkcCj5` | `scene/canteen-eastfull/` |
| `space/d/oa1eFfQqBsnCoy6EYBKnK0` | `scene/nanyang-street/` |
| `space/d/UigWx7yYcLUdQFbsCD58JG` | `tool/survey-kit/` |
| `space/d/hhLhXHEaOdMr5hQWzIi3nM` | `ref/scene-index/` |
| `space/d/4veI8pE0jx71MxZ9HuiLM0` | `lab/m4-racer/` |
| `space/d/joujampjkmdMGTdb4KdkWL` | `lab/duizhang/` |

未镜像（保留原链接）：

- `workbuddy.link/p/TfyvtbrDgOyhONQFu17J8r` — 任务对话记录页，靠宿主运行时渲染，无法独立成页。
- `space/d/g7KOng9pDLiZOA0LevlWAM`、`space/d/Cp7VLMvvblzPgBe2vDn46Y` — 节点类型不支持导出。

## 说明

- 镜像时移除了原平台的编辑器注入脚本（`/page/page_comm/inject.js`），页面本体未作改动。
- 全景页的六个子页由 `0N 名称.html` 重命名为 `p1.html`–`p6.html`，入口页链接已同步。
- 总平面体量、南洋小街尺寸等按原页面自述为**示意/假设值，非测绘数据**。

## 本地查看

```bash
python -m http.server 8000
```

打开 `http://127.0.0.1:8000/`。直接用 `file://` 打开门户页也可以，但多文件工程建议走本地服务器。
