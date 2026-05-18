<script>
import { useUserStore } from './store/user.js'

export default {
  onLaunch() {
    this.checkAuth()
  },
  onShow() {
    this.checkAuth()
  },
  methods: {
    /** 未登录时跳转登录页 */
    checkAuth() {
      const userStore = useUserStore()
      userStore.restoreFromStorage()
      if (userStore.isLoggedIn) {
        return
      }
      const pages = getCurrentPages()
      const current = pages[pages.length - 1]
      const route = current?.route || ''
      if (route !== 'pages/login/index') {
        uni.reLaunch({ url: '/pages/login/index' })
      }
    }
  }
}
</script>

<style lang="scss">
@import 'uview-ui/index.scss';

page {
  background-color: #f5f6f8;
  font-size: 28rpx;
  color: #303133;
  overflow-x: hidden;
  width: 100%;
}

.page {
  min-height: 100vh;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
}
</style>
