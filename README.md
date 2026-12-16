# Dida Calendar

**把滴答清单（Dida365 / TickTick）任务带进 Obsidian 原生日历，但不接管你的知识库。**

Dida Calendar is a lightweight, native-feeling Dida365 / TickTick calendar and task companion for Obsidian. Dida365 / TickTick stays the source of truth for tasks; Obsidian serves as your calendar, note-taking, and weekly review workspace.

## 设计原则

- **小而美**：聚焦日历、当天任务、任务摘要、周报与 NOTE 双向同步，不堆叠非必要功能。
- **原生优先**：基于 Obsidian `ItemView`、Vault API 与 `SecretStorage`，不依赖 Calendar、Tasks、Dataview 或 Templater。
- **数据边界清楚**：普通任务保存在滴答清单云端；NOTE 同步为普通 Markdown 文件；插件绝不扫描并自动上传整个 Vault 的普通笔记。
- **不破坏原文**：绝不调用 `vault.delete()`，绝不覆盖已有文件；周报归档与任务描述双向镜像严格限定在 `<!-- dida:... -->` 插件标记区块内。

## 核心功能

### 独立日历与任务视图
- **日 / 周 / 月 / 摘要** 四大内置视图，并支持将常用筛选保存为**自定义视图**固定到顶部切换栏。
- **月视图**：内置 1900–2100 农历、节气与公历/农历节日标签，显示 ISO 周数列（点击打开或创建周报），跨天任务按泳道横条排布；单日溢出显示 `+N` 按钮，点击即可弹出当天完整任务列表。
- **周 / 日视图**：带全天条区、当前时刻红线与自动定位滚动；默认聚焦工作时段并在出现早晚时段外任务时自动扩展小时范围；支持拖动空白时段创建任务、拖动任务调整日期与时段。
- **摘要视图**：按日期范围、清单、标签、状态（按范围自动拉取已完成任务）与优先级多维筛选，支持分组折叠、进度条及一键导出 Markdown 摘要。
- **清单筛选**：支持按滴答清单颜色药丸筛选，默认折叠保持界面清爽。

### 任务管理与笔记关联
- 直接使用滴答清单 / TickTick 的 `dp_` API 口令连接，保存在 Obsidian `SecretStorage` 中。
- 支持添加、完成、修改任务（标题、描述、标签、优先级、全天/时间段、重复规则），任务颜色跟随所属清单，完成重复任务后自动刷新至下一次循环。
- 任务可关联 Vault 中的任意 Markdown 笔记（`FuzzySuggestModal` 模糊搜索）；支持任务描述与关联笔记管理区块互同步；监听 Vault 重命名自动维护关联路径。

### 工作周报
- 支持自定义周报目录、命名模板（默认 `{weekYear}W{weekNo}-{suffix}`，采用 ISO 8601 周数）和默认后缀。
- 按所选周拉取已完成任务并按清单分组归档，仅更新 `<!-- dida:weekly-completed:start -->` 与 `<!-- dida:weekly-completed:end -->` 之间的区块，不触碰手写内容。

### 滴答 NOTE 双向同步
- 仅同步用户在设置中选定的单个「笔记（NOTE）」清单，导入到自定义 Vault 目录（默认 `滴答同步/笔记/`）。
- 基于 NOTE ID、文件路径与共同内容哈希跟踪变更，支持后台定时同步与状态栏快捷触发。
- 双方同时修改时保留双方内容并标记冲突，整理完成后下次同步直接推送并解除冲突；包含暂不支持的 Obsidian 专有语法（双链、嵌入、本地图片、YAML 属性、Callout、表格、代码块等）时跳过上传并保留本地原文。

## 网络使用与隐私说明（Network & Privacy Disclosure）

为实现任务、周报与 NOTE 同步，本插件仅在用户主动配置 API 口令后，通过 Obsidian 的 `requestUrl` 与用户所选区域的官方滴答清单 / TickTick Open API 通信：

- 中国区（滴答清单）：`https://api.dida365.com/open/v1`
- 国际版（TickTick）：`https://api.ticktick.com/open/v1`

说明：
- 插件不包含任何遥测、统计、广告或第三方中转服务器；
- API 口令仅保存在 Obsidian 本地的 `SecretStorage`（固定内部键名），不写入 `data.json`；
- 本地缓存拆分为轻量的设置文件 `data.json` 与独立任务缓存 `cache.json`（均位于插件目录内，不会写入你的笔记正文）。

## 安装与配置

### 方式一：Obsidian 社区插件市场（上架后）
1. 在 Obsidian 中打开「设置 → 第三方插件 → 社区插件市场」。
2. 搜索 **Dida Calendar** 并点击安装、启用。

### 方式二：从 GitHub Releases 手动安装
1. 前往 [Releases](https://github.com/ajiangstudy/dida-calendar/releases) 下载最新版本的 `main.js`、`manifest.json`、`styles.css`。
2. 放入 Vault 目录：`<Vault>/.obsidian/plugins/dida-calendar/`。
3. 在 Obsidian「设置 → 第三方插件」中启用 **Dida Calendar**。

### 首次连接
1. 打开插件设置，选择服务区域（中国区滴答清单 / 国际版 TickTick）。
2. 点击设置页入口前往滴答清单网页端「账户与安全 → API 口令」获取 `dp_` 开头的口令。
3. 粘贴口令并点击「保存并连接」。

> 最低支持 Obsidian `1.11.4`（需要 `SecretStorage` API）。

## 常用命令

- 打开滴答日历
- 同步滴答任务
- 添加滴答任务
- 同步滴答 NOTE 与 Obsidian
- 上传当前笔记为滴答 NOTE

## 开发与测试

本项目使用零构建原生 JavaScript：

```bash
npm run check
npm test
```

手动测试清单见 [TESTING.md](./TESTING.md)，数据边界与同步设计见 [docs/DATA-AND-SYNC.md](./docs/DATA-AND-SYNC.md)，版本变更见 [CHANGELOG.md](./CHANGELOG.md)。

## 许可证

MIT，见 [LICENSE](./LICENSE)。
