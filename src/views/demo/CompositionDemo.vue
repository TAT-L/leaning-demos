<template>
    <div class="demo-page">
        <h2>组合式 API 示例 Demo</h2>
        <p>当前计数：{{ count }}</p>
        <button @click="inc">增加</button>
        <button @click="dec">减少</button>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const count = ref(0);
const inc = () => count.value++;
const dec = () => count.value--;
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
.demo-page button {
    margin-right: 1rem;
    background: #646cff;
    color: #fff;
    border: none;
    padding: 0.5rem 1.2rem;
    border-radius: 6px;
    cursor: pointer;
}
.demo-page button:hover {
    background: #535bf2;
}
</style>
