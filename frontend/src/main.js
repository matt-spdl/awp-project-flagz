import { createApp } from 'vue'
import 'bootstrap'
import './assets/styles/index.scss'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import App from './App.vue'
import router from './router'

createApp(App).use(router).use(Toast).mount('#app')
