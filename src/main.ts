import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import VueMarkdown from 'vue3-markdown-it'
// import 'vue3-markdown-it/dist/style.css'

const app = createApp(App)
app.use(router)
app.component('VueMarkdown', VueMarkdown)
app.mount('#app')
