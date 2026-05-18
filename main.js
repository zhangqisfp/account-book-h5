import App from './App'
import pinia from './store/index.js'
// uni.$u 在模块加载时挂载；Vue3 不可 app.use(uView)，install 内使用了 Vue.filter
import uView from 'uview-ui'
import mixin from 'uview-ui/libs/mixin/mixin.js'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
Vue.use(uView)
App.mpType = 'app'
const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'

export function createApp() {
  const app = createSSRApp(App)
  app.use(pinia)
  app.config.globalProperties.$u = uni.$u
  app.mixin(mixin)
  return {
    app
  }
}
// #endif
