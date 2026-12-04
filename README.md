# 陶艺工坊

民俗工坊的陶艺模块。以九省十四件馆藏为对象，把「观察原件 — 研习两课 — 临制实操 — 出窑评级」做成一条可重复走的学习路径。

纯静态站点，无构建步骤，无运行时依赖。

## 本地运行

**macOS**：双击 `启动陶艺工坊.command`。首次运行如提示无法打开，在「系统设置 → 隐私与安全性」中点仍要打开，或在终端执行 `chmod +x 启动陶艺工坊.command`。

**Windows**：双击 `启动陶艺工坊.bat`。需要已安装 Python 3。

**手动启动**：

```sh
cd 陶艺工坊
python3 -m http.server 4186 --bind 127.0.0.1
```

脚本会检测服务是否已在运行，已在运行则直接打开浏览器；启动成功后自动打开 <http://127.0.0.1:4186/>。关闭窗口或按 Control+C 停止服务。

必须通过 HTTP 服务访问：窑口地图以独立 SVG 文件载入，`file://` 协议会被浏览器的同源策略拦下。

## 页面

| 页面 | 入口 | 说明 |
| --- | --- | --- |
| 窑口地图 | `index.html` | 九省域按省界着色，选择省份后右侧显示馆藏卡与研习进度 |
| 馆藏研习室 | `study.html?id=<关卡>` | 原件与同窑口对照器、藏品档案、两课阅读与判断题 |
| 临制工作台 | `workbench.html#replica/<关卡>` | 按原件临制：选泥、塑形、落纹、烧成 |
| 自由制作 | `workbench.html#create` | 同一套工序，不设原件对照 |
| 自由工坊展厅 | `studio.html` | 标准器轮播，可拖动环看 |
| 开发者看板 | `board.html` | 只读汇总各关资料卡与知识库 |

`workbench.html#shelf` 打开我的陶架。

## 目录结构

```
├── index.html, study.html, workbench.html, studio.html, board.html
├── 启动陶艺工坊.command / .bat    一键启动脚本
├── src/
│   ├── core/     基础设施：开发者模式、研习与熟练记录
│   ├── data/     内容数据：关卡、馆藏、泥料烧法、知识库、研习课程
│   ├── scene/    三维与交互：器物渲染、构件网格、纹样编辑、场景素材
│   └── pages/    各页面控制器
├── styles/       六个页面的样式表
├── assets/
│   ├── atlas/    窑口地图 SVG（独立文件，由 atlas.js 载入后注入）
│   ├── collection/  馆藏对照图
│   ├── clay-samples/  泥料试样图
│   └── standards/  标准器渲染图
└── docs/         架构说明、开发说明、资料库、改造计划
```

### 各层职责

**src/core** — 与内容无关的机制。`developer.js` 提供玩家/测试进度模式切换，测试记录用独立命名空间，不污染用户存档；`skills.js` 管理研习记录与熟练记录，决定工艺是否解除限制。

**src/data** — 全部可编辑的内容。新增关卡时主要改这里：`lessons.js` 与 `collection.js` 登记器物与器形参数，`provinces.js`、`longquan.js`、`cizhou.js` 补充地域关卡，`craft.js` 登记泥料、烧成路线与评分，`knowledge.js` 是知识库正文，`study-courses.js` 是两课的题目与阅读索引。

**src/scene** — 绘制与交互。`render.js` 按连续半径轮廓实时绘制器物并提供拾取；`replica-mesh.js` 生成壶盖、壶流、端把与双耳；`motif-editor.js` 提供手绘纹样编辑；其余文件是打包成 JS 的场景贴图与材质数据（内联为 data URI，避免 canvas 跨源污染）。

**src/pages** — 每个页面一个入口文件，负责把数据、场景与 DOM 串起来。

## 延伸阅读

架构分层与各文件职责见 [docs/架构说明.md](docs/架构说明.md)。

## 数据与存档

浏览器 localStorage 按页面来源隔离，始终使用同一地址可回到原有陶架。

| 键 | 内容 |
| --- | --- |
| `folk.pottery.shelf.v1` | 作品：坯形、落纹坐标、烧成结果与缩略图 |
| `folk.pottery.study.v1` | 每件器物的两课完成状态 |
| `folk.pottery.mastery.v1` | 三项均达成的器物与熟练记录 |
| `folk.pottery.replications.v1` | 关卡完成状态与历史最佳成绩 |
| `folk.pottery.developer` | 开发者模式（存于 sessionStorage） |

测试模式下的记录写在 `dev.` 前缀命名空间，与玩家存档隔离。

## 内容来源

馆藏器物的尺寸、年代与工艺描述取自故宫博物院、大都会艺术博物馆与 V&A 的公开藏品页，逐条记录在 [docs/资料库.md](docs/资料库.md) 与 `src/data/knowledge.js` 的 `source`/`url` 字段中。通识性内容标注为「陶艺通识」。

窑口地图的省界为示意性简化轮廓，用于导航，不作为地理依据。

## 已知限制

- 烧成演示是材料外观与工艺匹配的教学表达，不换算为具体温度或测温锥号。
- 器物形制按馆藏正面照与登记尺寸近似建模，未见背面、系结与精确壁厚。
- 界面以桌面端为主要适配目标，`style.css` 在 1050px 与 740px 设有降级断点。
