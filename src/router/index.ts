import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/HomePage.vue';

const routes = [
    { path: '/', name: 'Home', component: Home },
    // 示例 demo 路由，可根据实际 demo 组件添加
    { path: '/demo/form', name: 'FormDemo', component: () => import('../views/demo/FormDemo.vue') },
    { path: '/demo/directive', name: 'DirectiveDemo', component: () => import('../views/demo/DirectiveDemo.vue') },
    { path: '/demo/composition', name: 'CompositionDemo', component: () => import('../views/demo/CompositionDemo.vue') },
    { path: '/demo/codeStyle', name: 'codeStyleDemo', component: () => import('../views/demo/CodeStyle.vue') }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

export default router;
