# Dida Calendar

[English](./README.md) | 简体中文

**把滴答清单（Dida365 / TickTick）任务带进 Obsidian 原生日历，但不接管你的知识库。**

Dida Calendar 是一个轻量、原生的滴答清单 / TickTick 日历与任务协作插件。滴答清单继续作为任务主数据源，Obsidian 作为你的日历、笔记与周复盘工作空间。

## 设计原则

- **小而美**：聚焦日历、当天任务、任务摘要、周报与 NOTE 双向同步，不堆叠非必要功能。
- **原生优先**：基于 Obsidian `ItemView`、Vault API 与 `SecretStorage`，零运行时依赖（不依赖 Calendar、Tasks、Dataview 或 Templater）。
- **数据边界清楚**：普通任务保存在滴答清单云端；仅同步单个用户选定的 NOTE 清单；插件绝不扫描并自动上传整个 Vault 的普通笔记。
- **不破坏原文**：绝不调用 `vault.delete()`，绝不覆盖已有文件；周报归档与任务描述双向镜像严格限定在 `<!-- dida:... -->` 插件标记区块内。

## 核心功能

### 独立日历与任务视图
- **日 / 周 / 月 / 摘要** 四大内置视图，并支持将常用筛选保存为**自定义视图**固定到顶部切换栏。
- **月视图**：内置 1900–2100 农历、节气与公历/农历节日标签，显示 ISO 周数列（点击打开或创建周报），跨天任务按泳道横条排布；单日溢出显示 `+N` 按钮，点击即可弹出当天完整任务列表（`DayTasksModal`）。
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
- 仅同步用户在设置中选定的单个「笔记（NOTE）」清单到自定义 Vault 目录（默认 `滴答同步/笔记/`），支持自动上传该同步目录内新建的 Markdown 笔记（绝不扫描 Vault 其他目录）。
- 基于 NOTE ID、文件路径、标题与内容哈希双向跟踪变更，支持本地/远端双向改名、后台定时同步、状态栏快捷触发与设置页异常列表展示。
- 支持可选开启「上传时将双链转为 Obsidian 跳转链接」：上传时将 `[[双链]]` 转为可点击的 `obsidian://open?...` 链接（在滴答中点击直达 Obsidian），拉回本地时自动还原为原生 `[[双链]]`。
- 双方同时修改时保留双方内容并标记冲突；仅对无法作为纯文本上传的 `![[本地嵌入]]`、本地路径图片及未渲染 Templater 语法阻止上传并保留本地原文。

## 安装

### 方式一：Obsidian 社区插件市场（推荐）
1. 在 Obsidian 中打开「设置 → 第三方插件 → 社区插件市场」。
2. 搜索 **Dida Calendar** 并点击安装、启用。

### 方式二：从 GitHub Releases 手动安装
1. 前往 [Releases](https://github.com/ajiangstudy/dida-calendar/releases) 下载最新版本的 `main.js`、`manifest.json`、`styles.css`。
2. 放入 Vault 目录：`<Vault>/.obsidian/plugins/dida-calendar/`。
3. 在 Obsidian「设置 → 第三方插件」中启用 **Dida Calendar**。

> 最低支持 Obsidian `1.11.4`（需要 `SecretStorage` API）。

## 使用方法

### 1. 连接滴答清单账号
1. 打开「设置 → Dida Calendar」，选择服务区域（中国区滴答清单 / 国际版 TickTick）。
2. 点击设置页入口前往滴答清单网页端「账户与安全 → API 口令」获取 `dp_` 开头的口令。
3. 粘贴口令并点击「保存并连接」。

### 2. 打开日历与管理任务
- 点击左侧 Ribbon 日历图标，或在命令面板运行「打开滴答日历」。
- 在顶部切换 **日 / 周 / 月 / 摘要** 及已固定的 **自定义视图**。
- 点击任务可查看、编辑、完成或关联笔记；拖动任务可改期或调整时间段；在日/周视图空白时间格拖动可快速创建定时任务。
- 点击任意 ISO 周数（如 `W50` / `50周`）可打开或创建对应周报并按清单归档本周完成任务。

### 3. 可选：配置滴答 NOTE 双向同步
1. 在「设置 → Dida Calendar → 滴答笔记 NOTE 同步」中选择一个类型为 **NOTE** 的滴答清单，并设置本地保存目录。
2. 通过命令面板「同步滴答 NOTE 与 Obsidian」或点击底部状态栏「滴答笔记」即可同步。
3. 使用命令「上传当前笔记为滴答 NOTE」可将当前打开的 Markdown 笔记创建为滴答 NOTE。

### 常用命令
- 打开滴答日历
- 同步滴答任务
- 添加滴答任务
- 同步滴答 NOTE 与 Obsidian
- 上传当前笔记为滴答 NOTE

## 网络使用与隐私说明

为实现任务、周报与 NOTE 同步，本插件仅在用户主动配置 API 口令后，通过 Obsidian 的 `requestUrl` 与用户所选区域的官方滴答清单 / TickTick Open API 通信：

- 中国区（滴答清单）：`https://api.dida365.com/open/v1`
- 国际版（TickTick）：`https://api.ticktick.com/open/v1`

说明：
- 插件不包含任何遥测、统计、广告或第三方中转服务器；
- API 口令仅保存在 Obsidian 本地的 `SecretStorage`（固定内部键名），不写入 `data.json`；
- 本地缓存拆分为轻量的设置文件 `data.json` 与独立任务缓存 `cache.json`（均位于插件目录内，不会写入你的笔记正文）。

## 开发与测试

本项目使用零构建原生 JavaScript：

```bash
npm run check
npm test
```

手动测试清单见 [TESTING.md](./TESTING.md)，数据边界与同步设计见 [docs/DATA-AND-SYNC.md](./docs/DATA-AND-SYNC.md)，版本变更见 [CHANGELOG.md](./CHANGELOG.md)。

## 许可证

MIT，见 [LICENSE](./LICENSE)。
