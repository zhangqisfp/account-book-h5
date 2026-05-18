import config from '../config/index.js'

/** 封装 uni.request，自动携带 JWT */
const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync(config.tokenKey)
    const header = {
      'Content-Type': 'application/json',
      ...options.header
    }
    if (token) {
      header.Authorization = `Bearer ${token}`
    }

    uni.request({
      url: `${config.baseUrl}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header,
      success: (res) => {
        const body = res.data || {}
        if (res.statusCode === 401) {
          uni.removeStorageSync(config.tokenKey)
          uni.removeStorageSync(config.userKey)
          uni.reLaunch({ url: '/pages/login/index' })
          reject(new Error(body.message || '登录已过期'))
          return
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          if (body.success) {
            resolve(body.data)
          } else {
            reject(new Error(body.message || '请求失败'))
          }
        } else {
          reject(new Error(body.message || `请求错误 ${res.statusCode}`))
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络异常'))
      }
    })
  })
}

export const get = (url, data) => request({ url, method: 'GET', data })

export const post = (url, data) => request({ url, method: 'POST', data })

export const put = (url, data) => request({ url, method: 'PUT', data })

export const del = (url, data) => request({ url, method: 'DELETE', data })

export default request
