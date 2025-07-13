# LearningDome

本项目是一个基于 **Vue3 + TypeScript + Vite ** 的学习型 Demo 展示平台，旨在记录和分享前端学习过程中的各种实践案例。
帮助面试准备

## 特性

-   现代前端技术栈：Vue3、TypeScript、Vite
-   首页包含项目介绍与 Demo 列表入口
-   每个 Demo 独立路由，便于扩展
-   简洁美观的布局，适合学习与展示

## 快速开始

```bash
npm install
npm run dev
```

访问 [http://localhost:5173](http://localhost:5173) 查看效果。

## 目录结构

-   `src/views/Home.vue`：首页，含项目介绍与 Demo 列表
-   `src/views/demo/`：各类 Demo 示例页面
-   `src/components/DemoList.vue`：Demo 列表组件
-   `src/router/index.ts`：路由配置

### 代码风格管理实现说明

本项目集成了 Prettier（代码格式化）、ESLint（代码规范检查）以及 Git Hook（提交前自动检查），实现流程如下：

1. **Prettier** 统一代码格式，自动处理缩进、引号、分号等风格问题。
2. **ESLint** 检查并修复潜在的代码规范和语法问题，支持 Vue3 + TypeScript。
3. **Git Hook**（husky + lint-staged）在每次 git commit 前自动运行 ESLint 和 Prettier，保证提交代码风格一致、无低级错误。

开发者只需正常开发，提交时会自动触发检查和修复，无需手动执行格式化命令。

## 后续扩展

可根据学习内容持续添加更多 Demo。

## 配置文件说明

-   `tsconfig.json`：TypeScript 根配置文件，采用项目引用方式组织，统一管理前端与 Node 相关 ts 配置。
-   `tsconfig.app.json`：前端应用（src 目录）TypeScript 配置，包含严格类型检查和 Vue 文件支持。
-   `tsconfig.node.json`：Node 相关（如 Vite 配置）TypeScript 配置，适用于 Vite 等工具链脚本。
-   `vite.config.ts`：Vite 构建工具主配置文件，负责插件、开发服务器等前端构建相关设置。
-   `package.json`：项目依赖、脚本命令、元信息的声明文件。

如需了解更多配置细节，可查阅各文件内注释。

---

如有建议欢迎提 issue！
