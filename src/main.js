import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { ElButton, ElCard, ElEmpty, ElInput, ElLoading, ElTag } from 'element-plus'
import 'element-plus/dist/index.css'
import './styles/main.css'
import App from './App.vue'
import router from './router/index.js'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.component('ElButton', ElButton)
app.component('ElCard', ElCard)
app.component('ElEmpty', ElEmpty)
app.component('ElInput', ElInput)
app.component('ElTag', ElTag)
app.directive('loading', ElLoading.directive)
app.mount('#app')
