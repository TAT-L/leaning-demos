<template>
  <div>
    <h1>Webpack Demo Showcase</h1>

    <hr />
    <Suspense>
      <template #default>
        <AsyncBigComponent />
      </template>
      <template #fallback>
        <div>大组件加载中...</div>
      </template>
    </Suspense>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const AsyncBigComponent = defineAsyncComponent(() => import('@/components/BigComponent.vue'))
</script>
