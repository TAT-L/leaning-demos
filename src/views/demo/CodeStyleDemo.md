# 代码风格管理实践

## 实现步骤及原因

### 1. Prettier 配置

统一团队代码格式，自动处理代码样式，减少代码审查中的格式讨论。

- semi: false - 去掉分号，使代码更简洁
- singleQuote: true - 使用单引号，减少字符数
- printWidth: 100 - 适中的行长度，兼顾可读性和空间利用

### 2. ESLint 配置

确保代码质量，捕获潜在问题，强制执行最佳实践。

- 继承 Vue3 推荐配置
- 集成 TypeScript 检查
- 自定义规则满足团队需求

### 3. Git Hooks (husky + lint-staged)

自动化代码检查，确保提交的代码符合规范。

- pre-commit: 提交前自动运行 lint-staged
- lint-staged: 只检查修改的文件，提高效率

### 4. husky install 的作用

`husky install` 是 husky v6+ 初始化 Git 钩子的命令。它会在项目根目录下创建 `.husky` 文件夹，并配置 Git 的 `core.hooksPath`，让所有 Git 钩子（如 pre-commit）都在 `.husky` 目录下生效，Git 就会忽略 hooks 目录，直接用 .husky 目录下的钩子文件。

```javascript

.husky/
├── _/                # husky 内部辅助脚本目录（自动生成）
│   └── husky.sh      # husky 的核心脚本（自动生成）
├── pre-commit        # pre-commit 钩子脚本（你自定义/自动生成）
├── pre-push          # pre-push 钩子脚本（可选）
└── ...               # 其他 git 钩子（如 commit-msg 等，可选）

```

**为什么要加到 package.json 的 prepare 脚本？**
这样每次 `npm install` 时都会自动初始化 husky，保证团队成员和 CI 环境都能自动获得钩子支持，无需手动执行 `husky install`。

- 自动化初始化，避免遗漏
- 团队协作和 CI/CD 一致性
- 主流包管理器（npm/yarn/pnpm）都支持 prepare 钩子

### 5. 提交前自动检查的流程

1. 开发者 `git add .` 后执行 `git commit`
2. Git 触发 `.husky/pre-commit` 脚本
3. 脚本中运行 `npx lint-staged`，只检查暂存区的文件
4. lint-staged 依次执行 ESLint 和 Prettier 检查/修复
5. 如有未通过，commit 会被阻止，需修复后再提交

这样可以保证每次提交的代码都符合团队风格和质量要求。

## 收益

- 提高代码质量和可维护性
- 减少团队成员间的代码风格争议
- 自动化流程，减少人工干预
- 及早发现并修复潜在问题
