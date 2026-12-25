# dsh-skill调用小窗口

> GitHub 项目展示名：**dsh-skill调用小窗口**  
> 技术包名：`dsh-skill-quick-launcher` · 插件界面显示名：技能快捷球 / Skill quick launcher

[![最新发布](https://img.shields.io/github/v/release/k2k3k/dsh-skill-call-window)](https://github.com/k2k3k/dsh-skill-call-window/releases/latest)
[![DSH](https://img.shields.io/badge/DSH-0.3.0--rc.5-4d6bfe)](https://github.com/k2k3k/dsh-skill-call-window)

给 DeepSeek Harness（DSH）对话输入区旁加一个**可拖拽的技能悬浮球**：收起时是一颗 44 px 的蓝色发光小球；点击后展开技能图标墙、搜索框和中文详情。点击技能只把调用写进当前草稿，**不会自动发送消息**。

当前版本：`0.3.0`。这是可分发的本地 DSH 插件包，不发布到 npm 商店。

![安装包在隔离 DSH 配置中的运行效果](evidence/06-installed-package.png)

## 安装（目标电脑）

运行环境：DSH Desktop `0.3.0-rc.5` 系列（`engines.dsh: ^0.3.0-rc.5`）。插件没有需要单独安装的运行时依赖，不需要先安装 Node、npm、React 或 pnpm。

1. 从 [GitHub Releases](https://github.com/k2k3k/dsh-skill-call-window/releases/latest) 下载 `dsh-skill-quick-launcher-0.3.0.tgz`，复制到目标电脑上的稳定目录；安装后不要移动或删除该文件。
2. 在 DSH 打开插件管理页（Plugins），点击“添加插件” → “安装第三方插件”。
3. 粘贴 `.tgz` 的**绝对路径**，例如 `C:\Apps\DSH-Plugins\dsh-skill-quick-launcher-0.3.0.tgz`，确认安装。带空格的路径请按界面要求保留引号或直接用绝对路径。
4. 若插件行处于关闭状态则启用它；若界面提示需要重启，请按提示重启 DSH。没有重启提示时直接刷新或重开对话页即可。
5. 打开任意对话，输入区左侧应出现蓝色悬浮球。点击后能看到技能列表和搜索框；点击一项，草稿中只追加技能调用。

也可以在能调用 `plugin_manager` 的会话里执行同等的官方安装流程：

```json
{
  "action": "install_bundle",
  "target": "C:\\Apps\\DSH-Plugins\\dsh-skill-quick-launcher-0.3.0.tgz"
}
```

安装识别到的包名和插件行 id：

- 包名：`dsh-skill-quick-launcher`
- 插件行：`skill-quick-launcher`
- 显示标题：`技能快捷球` / `Skill quick launcher`

### 升级与卸载

- 升级：在插件管理页先移除旧版，再按上面步骤安装新版 `.tgz`，然后重开或刷新页面。若提示需要重启，按提示操作。
- 卸载：在插件管理页移除“技能快捷球”。不需要修改 DSH 核心文件，也不需要运行随仓库保存的开发脚本。
- 插件的拖动坐标只保存在当前 DSH 窗口的 `localStorage`（键 `dsh-skill-quick-launcher.ball-position.v1`）。清除站点数据或更换机器后回到默认位置，属于正常现象。

## 怎么用

1. **收起**：对话区左侧的蓝色发光球。点击展开；再次点击、按 `Esc` 或点击面板外收起。`Esc` 后焦点回到小球。
2. **拖动**：按住小球移动超过 4 px 才进入拖动，不会误触展开/收起。松手保存位置，并始终夹在窗口可视范围内（四周至少 8 px）。窗口缩小时也会重新夹回边界。
3. **面板定位**：面板跟随小球；右侧空间不足时翻到左侧，靠近顶部或底部时夹在窗口内。技能多时在面板内部滚动。
4. **选择技能**：直接点图标，或按技能名、中文别名、用途关键词筛选。例如搜索“图表”只返回 `/diagram-design`。悬停或键盘聚焦图标，底栏显示 `/技能名` 和中文用途说明。
5. **草稿规则**：
   - 空草稿或只有空白：填入 `/技能名 `；
   - 普通文本末尾不是空白：保留原文，另起一行追加 `/技能名 `；
   - 普通文本末尾已有空白：保留原文，直接追加 `/技能名 `；
   - 富文本引用：尽可能在当前光标处插入，不重写插入点外的已有内容；插入前会重新校验版本、选区和引用边界。若草稿刚被别处改动，会提示“草稿刚刚变化，请再点一次”。

插件没有发送消息的调用，按回车才会发送。

## 包里有什么

```text
dsh-skill-quick-launcher/
├─ package.json              DSH 清单、版本范围、出口与打包白名单
├─ cordis.patch.yml          插入插件行 skill-quick-launcher
├─ lib/index.js              宿主侧无副作用空壳
├─ lib/client.js             浏览器入口（由源码构建，勿手改）
├─ locale/zh.json            中文标题与说明
├─ locale/en.json            英文标题与说明
├─ icon.svg                  插件图标
└─ README.md                 本说明
```

源码仓库另外保留 `src/`、`scripts/`、`test/` 和 `evidence/`，它们不进入发布包。

## 开发与验证

源码构建只需要 Node.js 24；不安装第三方 npm 包。

```powershell
git clone https://github.com/k2k3k/dsh-skill-call-window.git
cd dsh-skill-call-window
npm run build
npm test
npm run verify
npm pack --pack-destination dist
```

- `npm run build`：从 `src/plugin.cjs` 与 `src/styles.css` 生成 `lib/client.js`。
- `npm test`：运行技能目录、搜索、草稿插入、富文本保护、悬浮球边界与布局的 14 项单元测试。
- `npm run verify`：核对构建产物与源码同步、入口/补丁/中英文展示信息/图标/分发白名单，并禁止源码出现直接提交草稿的调用。
- `npm pack`：按 `package.json` 的 `files` 白名单生成可安装的 `.tgz`。

## 兼容性与边界

- 插件只使用 DSH `0.3.x` 已提供的客户端模块装载、slot、`remote.skills.list` 与输入框草稿接口；它不修改 DSH 核心、不新增技能、不改写系统提示，也不保存新的对话数据。
- 已声明 `engines.dsh: ^0.3.0-rc.5`；更高大版本未验证，DSH 会在安装前拒绝不兼容版本。
- 技能清单来自当前会话的 `remote.skills.list`。内置的中文名称、说明和图标覆盖 29 个已知技能；以后新出现的技能仍可搜索和点击，但会用统一星形占位图标，没有中文内容时显示“已加载的技能，暂无中文简介”。
- 中文说明为人工整理文案，不保证与未来版本技能文档逐字一致。
- 它不替代 `/` 指令菜单，不是系统级桌面浮窗；悬浮球只在本 DSH 窗口内移动，不控制系统鼠标。
