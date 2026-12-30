# AGENTS.md

Wake Tools — 为开发者准备的小工具集合：时间戳转换、JSON 格式化、Base64、UUID、颜色转换等。中文 UI,Cloudflare Workers 静态部署。

## 项目形态

这是一个**纯静态前端站点**,没有构建步骤、没有依赖管理、没有测试框架。

- 无 `package.json` / `node_modules`
- 无 TypeScript / 无 ESLint / 无 Prettier
- 无 CI 配置 (`.github/workflows/` 不存在)
- 无单元测试

修改后直接 push,Cloudflare Workers 拉取根目录作为 assets 部署。

## Setup commands

| 用途 | 命令 |
|---|---|
| 本地预览 | `npx wrangler dev` (默认 `http://localhost:8787`) |
| 部署到生产 | `npx wrangler deploy` |
| 安装 wrangler | `npm install -g wrangler` (按需) |

没有 `install` / `build` / `lint` / `test` / `typecheck` 命令 —— 项目不需要。**不要尝试加构建步骤**。

## Project layout

```
wake_tools/
├── index.html         # 单页入口 (lang="zh-CN")
├── _headers           # Cloudflare 缓存策略 (js/css 一年 immutable,HTML 每次校验)
├── sw.js              # Service Worker (导航网络优先+超时回退缓存,资源缓存优先;见下)
├── css/
│   └── style.css      # 全站样式 (Precision Console 风格,系统字体栈 + JetBrains Mono 异步加载)
├── js/
│   ├── icons.js       # SVG 图标常量 (NS.IC / NS.SVG)
│   ├── utils.js       # 通用工具函数 (复制、toast、防抖等)
│   ├── tools.js       # NS.TOOLS 元数据注册表与主要工具实现
│   ├── xml2json.js    # XML 转 JSON 独立模块 (挂载 NS.Tools.xml2json)
│   └── app.js         # 路由、搜索、主题切换等入口逻辑
├── wrangler.jsonc     # Cloudflare Workers 配置 (assets 模式)
└── README.md          # 中文说明文档 (另有 README.en.md)
```

**加载顺序硬编码在 `index.html`**:`icons.js` → `utils.js` → `tools.js` → `xml2json.js` → `app.js` (均带 `defer`,按文档顺序执行)。新增脚本必须按这个顺序追加,且自检不破坏全局命名空间 (`window.WT`)。

**缓存失效规则**:`_headers` 把 `/js/*`、`/css/*` 设为一年 immutable,失效全靠 `index.html` 里的 `?v=N` 查询参数 —— **改动任何 js/css 内容后必须同步 bump 对应的 `?v=N`**,否则老用户一年内看不到更新。字体策略:中文走系统字体栈,不加载 Inter;JetBrains Mono 用 `media="print" onload` 异步加载,不要改回渲染阻塞的同步 `<link>`。

**Service Worker (`sw.js`)**:预缓存列表是 install 时解析首页 HTML 里的 `?v=` 自动生成的,**新增/升级资源不需要登记 sw.js**;但改缓存策略本身(策略逻辑、缓存结构)要 bump `CACHE_NAME`,旧缓存会在 activate 时清掉。只拦截同源 GET,导航请求网络优先 3s 超时后回退缓存(弱网秒开),静态资源缓存优先。

## Code style

观察到的约定 (无强制工具,以代码 review 为准):

- 全局命名空间 `window.WT`,避免污染全局
- 模块化用 IIFE 或对象挂载,**不用 ES Modules** (无构建工具,`<script>` 标签加载)
- 字符串一律双引号,缩进 2 空格
- 中文 UI 文案,代码注释也可用中文
- 图标统一走 `NS.IC(svgPath)` 工厂函数,内联 SVG 不写死
- 工具元数据加到 `js/tools.js` 的 `NS.TOOLS`,实现挂到 `NS.Tools[id]`(返回 `{ view, bind }`);代码量大的独立模块可单独放 `js/<name>.js` 挂载 `NS.Tools`,在 `index.html` 于 `tools.js` 后、`app.js` 前引入
- 改 CSS 优先复用现有的 CSS 变量 (`--bg`, `--fg`, `--accent` 等),不新增 magic color

## Testing instructions

**项目没有自动化测试**。所有"测试"都是手动浏览器验证:

1. 启动 `npx wrangler dev`,打开 `http://localhost:8787`
2. 新增/修改的工具必须:
   - 在工具列表里能搜到 (⌘K)
   - 路由跳转正常 (URL hash 切换)
   - 输入边界用例:空串、超长串、特殊字符、Unicode
   - 复制按钮工作 (`navigator.clipboard`)
   - 主题切换 (深/浅色) 不破坏布局
3. 键盘可达性:`Tab` 顺序合理、可见 focus ring、`Esc` 关闭弹层 (如有)
4. 移动端:窗口缩到 375px 宽度不破版

Commit 信息里附**手动验证清单**(边界用例、浏览器测试等),重大改动也可以截图。

## Commit conventions

- 主分支:`main`。这是个人小项目,直接 commit + push 到 `main`,**不需要开分支、不要提 PR**
- 改动大、需要讨论的:可以临时开 `wt/<短描述或 id>` 分支走 PR(参考历史 `wt/90547cbb`),但日常小改动不必
- Commit message 用 **conventional commits 中文风格**:
  - `feat:` 新功能 / 新工具
  - `fix:` bug 修复
  - `style(ui):` UI/UX 调整
  - `refactor:` 重构 (无功能变化)
  - `chore:` 杂项 (清理、配置、依赖)
  - `docs:` 文档
- 例:`feat: 新增字符串拼接工具,工具总数 30 → 31`

## Security

- **绝不提交任何密钥**:`.dev.vars` / `.env` 在 `.gitignore` 里,新加的 secret 文件也请追加到 `.gitignore`
- `<a target="_blank">` 必须带 `rel="noopener"` (现有代码已遵循)
- 用户输入的工具 (Base64 解码、JSON parse 等) 全部本地运行,**不向外发请求** —— 不要改这点
- wrangler 配置变更注意 `compatibility_flags` 是否影响 runtime 行为

## 协作注意事项

- 这是个**用户公开访问**的小工具集,UI 一致性比"巧妙"更重要
- 新工具优先复用现有 `WT.utils.*` 工具函数,不要重新发明轮子
- 改动 `js/tools.js` 时注意文件已超 200KB,小工具放在文件末尾的 `NS.Tools` 注册区;配置多、体量大的工具优先独立成模块文件(参考 `js/xml2json.js`)
- 工具页布局:顶层 `.row` 会把整页锁在一屏(`.tool-panel:has(> .row)`),短视口下左栏内容溢出、**被右栏面板压住**。配置项多的新工具用上下堆叠的 `.panel`(参考 UUID / Lorem / 假数据),别套 `.row` 双栏
- 未提交改动 (`git status` 看到的 `js/icons.js`、`js/tools.js`) 通常是上一次会话遗留,开始工作前先确认是否要保留