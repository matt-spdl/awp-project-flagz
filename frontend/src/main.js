import { createApp } from 'vue'
import 'vue-toastification/dist/index.css'
import 'bootstrap'
import './assets/styles/index.scss'
import './assets/styles/base.css'
import Toast from 'vue-toastification'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(router)

app.use(Toast)

app.mount('#app')
