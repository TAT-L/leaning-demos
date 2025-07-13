<template>
  <div style="border: 1px solid #aaa; padding: 16px; margin-top: 16px">
    <h3>我是一个大组件（BigComponent）</h3>
    <p>此组件用于演示异步按需加载、依赖优化和图片懒加载。</p>
    <ul>
      <li v-for="item in bigList" :key="item">数据 {{ item }}</li>
    </ul>
    <div style="margin-top: 24px">
      <h4>图片懒加载演示</h4>
      <img
        v-lazy="lazyImg"
        alt="懒加载图片"
        width="300"
        height="200"
        style="background: #eee; display: block; margin-bottom: 16px"
      />
      <span>向下滚动页面，图片进入可视区时才会加载</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import chunk from 'lodash/chunk' // 按需引入 lodash
import _ from 'lodash-es' // 故意全量引入 lodash-es 以模拟大包
import * as echarts from 'echarts'
import moment from 'moment'
import { getCurrentInstance, Directive } from 'vue'

const bigList = chunk(
  Array.from({ length: 1000 }, (_, i) => i + 1),
  1
).map((arr: number[]) => arr[0])
const now = moment().format('YYYY-MM-DD HH:mm:ss')
const a = echarts.init(document.createElement('div'))
const sum = _.sum([1, 2, 3, 4, 5])
const lazyImg = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600'

// v-lazy 指令实现
const vLazy: Directive<HTMLImageElement, string> = {
  mounted(el, binding) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          el.src = binding.value
          observer.unobserve(el)
        }
      })
    })
    observer.observe(el)
    ;(el as any)._lazyObserver = observer
  },
  unmounted(el) {
    if ((el as any)._lazyObserver) {
      ;(el as any)._lazyObserver.disconnect()
    }
  }
}

// 注册本地指令（仅本组件演示，实际建议全局注册）
const app = getCurrentInstance()?.appContext.app
if (app) {
  app.directive('lazy', vLazy)
}
</script>
