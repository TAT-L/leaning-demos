<template>
    <div class="demo-page">
        <h2>基础表单 Demo</h2>
        <form @submit.prevent="onSubmit">
            <label> 用户名：<input v-model="username" required /> </label>
            <button type="submit">提交</button>
        </form>
        <p v-if="submitted">你输入的用户名：{{ username }}</p>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const username = ref('');
const submitted = ref(false);
function onSubmit() {
    submitted.value = true;
}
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
.demo-page form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}
.demo-page input {
    padding: 0.5rem;
    border: 1px solid #ccc;
    border-radius: 6px;
}
.demo-page button {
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
