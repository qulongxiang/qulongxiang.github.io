# qulongxiang.github.io

个人技术站，定位为「**研发效能 · 技术工具 · 实践笔记**」的展示窗口：一页式门户负责建立整体印象（关于 / 技术栈 / 工具箱 / 文章 / 项目），`posts/` 下的独立页面承载长文。

纯静态实现，零依赖、无构建步骤，push 到 `main` 分支即可由 GitHub Pages 发布。

## 目录结构

```text
.
├── index.html              # 首页：门户 + 全部区块
├── posts/
│   └── hello-world.html    # 示例文章页（可复制为新文章模板）
├── assets/
│   ├── css/style.css       # 全站样式与响应式规则
│   ├── js/main.js          # 粒子背景 / 鼠标联动 / 滚动动效
│   └── favicon.svg         # 站点图标
└── README.md
```

## 视觉效果

- Canvas 粒子网络：粒子自动漂移、互相连线；鼠标靠近时产生斥力与联动线
- 跟随鼠标的渐变光晕（线性插值平滑移动）
- 卡片 3D 倾斜 + 指针位置高光、按钮磁吸效果
- 打字机标题、跑马灯技术标签、滚动渐显、导航高亮、顶部进度条
- 支持 `prefers-reduced-motion`，移动端有独立菜单与布局

## 本地预览

```bash
python -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765/
```

也可以直接双击 `index.html` 打开。

## 自定义清单

发布前建议替换以下内容（均为示例/占位内容）：

1. `index.html` 中联系区的 `mailto:hello@example.com` → 你的真实邮箱
2. 技术栈、工具箱、文章与项目区块的条目 → 你的真实内容
3. 文章卡片中「规划中」的条目 → 替换为已发布文章的链接（`posts/xxx.html`）
4. `README.md` 顶部描述与页脚年份等文案
5. 若要改主题色，修改 `assets/css/style.css` 中 `:root` 的 `--accent` / `--accent-2` / `--accent-3` 和 `--gradient`

新建文章：复制 `posts/hello-world.html`，修改标题、正文和头部的 `<title>` / description，并在首页文章区添加对应卡片。

## 发布

在 GitHub 仓库 Settings → Pages → Build and deployment 中选择 **Deploy from a branch**，分支选 `main`、目录选 `/root`，保存后访问 `https://qulongxiang.github.io/`。

若使用自定义域名，在仓库根目录添加 `CNAME` 文件写入域名，并在域名服务商处配置 CNAME 解析。
