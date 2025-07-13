<script setup lang="ts">
// 这里可以后续通过 props 或 API 获取 demo 列表
const demos = [
    { name: '基础表单', path: '/demo/form' },
    { name: '自定义指令', path: '/demo/directive' },
    { name: '组合式 API 示例', path: '/demo/composition' },
    { name: '代码风格 Demo', path: '/demo/codeStyle' }
    // 可继续添加更多 demo
];
</script>

<template>
    <section class="demo-list">
        <h2>Demo 列表</h2>
        <ul>
            <li v-for="demo in demos" :key="demo.path">
                <router-link :to="demo.path">{{ demo.name }}</router-link>
            </li>
        </ul>
    </section>
</template>

<style scoped>
.demo-list {
    margin-top: 2rem;
    padding: 1.5rem;
    background: #f8f9fa;
    border-radius: 12px;
    box-shadow: 0 2px 8px #0001;
}
.demo-list h2 {
    margin-bottom: 1rem;
    font-size: 1.3rem;
    color: #333;
}
.demo-list ul {
    list-style: none;
    padding: 0;
}
.demo-list li {
    margin-bottom: 0.5rem;
}
.demo-list a {
    color: #646cff;
    text-decoration: none;
    font-weight: 500;
}
.demo-list a:hover {
    text-decoration: underline;
}
</style>
