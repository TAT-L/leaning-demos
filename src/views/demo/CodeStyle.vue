<!-- filepath: src/views/demo/CodeStyleDemo.vue -->

<template>
  <div class="code-style-demo">
    <div v-if="loading">加载中...</div>
    <div v-else>
      <vue-markdown :source="markdownContent" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
// 推荐使用 vue3-markdown-it 或 vue-markdown-render 组件库
import VueMarkdown from 'vue3-markdown-it'
// import 'vue3-markdown-it/dist/style.css'

const markdownContent = ref('')
const loading = ref(true)

onMounted(async () => {
  // 动态加载 markdown 文件内容
  const res = await fetch('/src/views/demo/CodeStyleDemo.md')
  markdownContent.value = await res.text()
  loading.value = false
})
</script>
<style scoped>  
.code-style-demo {
  max-width: 800px;
  text-align: left;
}
</style>

