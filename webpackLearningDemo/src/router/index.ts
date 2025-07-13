import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomePage.vue') // 路由懒加载
  }
  // {
  //     path: '/demo1',
  //     name: 'Demo1',
  //     component: () => import('../views/demo/Demo1.vue') // 路由懒加载
  // }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
