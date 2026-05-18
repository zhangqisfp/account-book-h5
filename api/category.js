import { get, post, put, del } from '../utils/request.js'

/** 获取分类列表 */
export const getCategories = (params) => get('/categories', params)

/** 创建分类 */
export const createCategory = (data) => post('/categories', data)

/** 更新分类 */
export const updateCategory = (id, data) => put(`/categories/${id}`, data)

/** 删除分类 */
export const deleteCategory = (id) => del(`/categories/${id}`)
