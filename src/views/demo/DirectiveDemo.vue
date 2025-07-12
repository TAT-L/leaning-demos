<template>
    <div class="demo-page">
        <h2>自定义指令 Demo</h2>
        <input v-focus placeholder="页面加载后自动聚焦" />
    </div>
</template>

<script setup lang="ts">
// import { onMounted, ref } from 'vue';
// import { useDirective } from './useDirective';

// 自定义 v-focus 指令
const vFocus = {
    mounted(el: HTMLElement) {
        el.focus();
    }
};
</script>

<script lang="ts">
export default {
    directives: {
        focus: {
            mounted(el: HTMLElement) {
                el.focus();
            }
        }
    }
};
</script>

<style scoped>
.demo-page {
    max-width: 400px;
    margin: 2rem auto;
    padding: 2rem;
    background: #f4f6fb;
    border-radius: 12px;
    box-shadow: 0 2px 8px #0001;
}
.demo-page h2 {
    margin-bottom: 1rem;
}
.demo-page input {
    padding: 0.5rem;
    border: 1px solid #ccc;
    border-radius: 6px;
    width: 100%;
}
</style>
