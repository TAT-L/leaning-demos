# Git Hook 配置说明

## pre-commit hook

本项目使用 husky 和 lint-staged 在提交代码前自动运行代码检查和格式化。

### lint-staged 配置

在 package.json 中：

```json
"lint-staged": {
  "*.{vue,js,ts,jsx,tsx}": [
    "eslint --fix",     // 先运行 ESLint 自动修复
    "prettier --write"  // 再运行 Prettier 格式化
  ]
}
```

### husky 配置

在 .husky/pre-commit 中：

```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx lint-staged  # 提交前运行 lint-staged 配置的命令
```

## 配置说明

1. pre-commit hook 会在每次 `git commit` 前触发
2. 只会检查暂存区（git add）的文件
3. 如检查不通过，提交会被阻止
4. 可通过 `git commit -n` 临时跳过检查（不推荐）
