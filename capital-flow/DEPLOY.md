# 资金流动观察站 - GitHub Pages 部署指南

## 在线预览
项目为纯前端静态页面，可直接部署到 GitHub Pages 并分享链接。

## 部署步骤

### 1. 创建 GitHub 仓库
1. 登录 [GitHub](https://github.com)
2. 新建一个仓库，例如 `capital-flow`
3. 将本项目所有文件推送到仓库根目录

### 2. 开启 GitHub Pages
1. 进入仓库 **Settings** -> **Pages**
2. **Source** 选择 `Deploy from a branch`
3. **Branch** 选择 `main` / `master`，文件夹选择 `/(root)`
4. 点击 **Save**
5. 等待约 1 分钟，访问 `https://<你的用户名>.github.io/capital-flow/`

### 3. 分享链接
部署成功后，直接复制浏览器地址即可分享。页面底部也提供了"复制链接"按钮。

## 关于真实数据接入

当前页面使用**模拟数据**演示视觉效果。由于浏览器安全策略（CORS），纯静态页面**无法直接请求**东方财富、同花顺等国内行情接口。

### 接入真实数据的可行方案

#### 方案 A：后端代理（推荐）
搭建一个轻量级后端（Node.js / Python / Cloudflare Workers），由后端调用东方财富/ Yahoo Finance API，前端再请求你自己的后端。

需修改的文件：`js/data.js`
- 将 `generateMarketData()` 替换为真实 API 请求
- 示例接口占位已在代码中预留好数据结构

#### 方案 B：使用公开 CORS API
部分海外数据源（如 Alpha Vantage、Finnhub）支持前端直接调用，需申请 API Key。

#### 方案 C：爬虫 + GitHub Actions 定时更新
用 GitHub Actions 定时抓取数据并生成 JSON 文件提交到仓库，前端读取同域 JSON。

## 技术栈
- HTML5 + CSS3（暗色主题，Flex/Grid 布局）
- ECharts 5（桑基图 Sankey 可视化）
- 原生 JavaScript（无框架依赖）

## 项目结构
```
capital-flow/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式
├── js/
│   ├── data.js         # 数据结构与模拟数据生成
│   ├── chart.js        # ECharts 桑基图渲染
│   └── app.js          # 页面交互与自动刷新
└── DEPLOY.md           # 本文件
```
