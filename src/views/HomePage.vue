<template>
  <main class="home-container">
    <section class="intro">
      <h1>LearningDome</h1>
      <p>
        本项目是一个基于 Vue3 + TypeScript + Vite + Webpack 的学习型 Demo
        展示平台，旨在记录和分享前端学习过程中的各种实践案例。
      </p>
    </section>
    <DemoList />
  </main>
</template>

<script setup lang="ts">
import DemoList from '../components/DemoList.vue'
const asdf22 = 123
console.log(asdf22)
</script>

<style scoped>
.home-container {
  max-width: 800px;
  margin: 2rem auto;
  padding: 2rem;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 24px #0002;
}
.intro {
  margin-bottom: 2rem;
  text-align: center;
}
.intro h1 {
  font-size: 2.5rem;
  color: #646cff;
  margin-bottom: 0.5rem;
}
.intro p {
  color: #555;
  font-size: 1.1rem;
}
</style>
