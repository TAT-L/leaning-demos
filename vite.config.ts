import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

import { cloudflare } from "@cloudflare/vite-plugin";

// Vite 配置文件，支持 Vue3 + TypeScript 项目
// 文档: https://vitejs.dev/config/
export default defineConfig({
    // 配置插件，这里启用 Vue 支持
    plugins: [vue(), cloudflare()],
    // 允许局域网设备访问开发服务器
    server: {
        host: '0.0.0.0', // 监听所有网络接口
        port: 5173
    }
});