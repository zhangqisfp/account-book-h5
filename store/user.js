import { defineStore } from 'pinia'
import config from '../config/index.js'
import * as userApi from '../api/user.js'

/** 用户状态 */
export const useUserStore = defineStore('user', {
  state: () => ({
    userInfo: null,
    token: ''
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    username: (state) => state.userInfo?.username || ''
  },
  actions: {
    /** 从本地存储恢复登录态 */
    restoreFromStorage() {
      const token = uni.getStorageSync(config.tokenKey)
      const userInfo = uni.getStorageSync(config.userKey)
      if (token) {
        this.token = token
        this.userInfo = userInfo || null
      }
    },
    /** 保存登录信息 */
    setAuth(user, token) {
      this.userInfo = user
      this.token = token
      uni.setStorageSync(config.tokenKey, token)
      uni.setStorageSync(config.userKey, user)
    },
    /** 用户登录 */
    async login(email, password) {
      const data = await userApi.login({ email, password })
      this.setAuth(data.user, data.token)
      return data
    },
    /** 用户注册 */
    async register(username, email, password) {
      const data = await userApi.register({ username, email, password })
      this.setAuth(data.user, data.token)
      return data
    },
    /** 退出登录 */
    logout() {
      this.userInfo = null
      this.token = ''
      uni.removeStorageSync(config.tokenKey)
      uni.removeStorageSync(config.userKey)
    }
  }
})
