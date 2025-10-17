import './assets/styles/lottery.scss'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'

const application = createApp(App);

application.use(createPinia());
application.use(router);
application.mount('#application');
