import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import { defineConfig } from 'eslint/config'

export default defineConfig([
  { ignores: ['webpackLearningDemo/**'] },
  { files: ['**/*.{js,mjs,cjs,ts,mts,cts,vue}'], plugins: { js }, extends: ['js/recommended'] },
  { files: ['**/*.{js,mjs,cjs,ts,mts,cts,vue}'], languageOptions: { globals: globals.browser } },
  tseslint.configs.recommended,
  pluginVue.configs['flat/essential'],
  { files: ['**/*.vue'], languageOptions: { parserOptions: { parser: tseslint.parser } } },
  {
    files: ['**/*.{ts,js,vue}']
    // rules: {
    //   '@typescript-eslint/naming-convention': [
    //     //常量必须大写且用下划线分隔
    //     'error',
    //     {
    //       selector: 'variable',
    //       modifiers: ['const'],
    //       format: ['UPPER_CASE'],
    //       leadingUnderscore: 'allow',
    //       trailingUnderscore: 'allow'
    //     }
    //   ]
    // }
  }
])
