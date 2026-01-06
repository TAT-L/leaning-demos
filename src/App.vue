<script setup lang="ts">
import { NConfigProvider, darkTheme } from 'naive-ui';
import { computed } from 'vue';

const isDark = computed(() => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
</script>

<template>
    <NConfigProvider :theme="isDark ? darkTheme : null">
        <div class="app-container">
            <router-view />
        </div>
    </NConfigProvider>
</template>

<style scoped>
body {
    background: #f4f6fb;
    overflow: hidden; /* 禁止最外层滚动条 */
}

.app-container {
    min-width: 1200px; /* 使用最小宽度统一布局宽度 */
    max-width: 1400px;
    margin: 0 auto;
    padding: 12px;
    height: 100%;
    overflow: hidden; /* 内部再控滚动 */
}
</style>
