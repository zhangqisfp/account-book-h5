import { post } from '../utils/request.js'

/** 用户注册 */
export const register = (data) => post('/users/register', data)

/** 用户登录 */
export const login = (data) => post('/users/login', data)
