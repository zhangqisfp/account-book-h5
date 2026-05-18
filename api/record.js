import { get, post, put, del } from '../utils/request.js'

/** 获取记账记录列表 */
export const getRecords = (params) => get('/records', params)

/** 获取单条记录 */
export const getRecordById = (id) => get(`/records/${id}`)

/** 创建记账记录 */
export const createRecord = (data) => post('/records', data)

/** 更新记账记录 */
export const updateRecord = (id, data) => put(`/records/${id}`, data)

/** 删除记账记录 */
export const deleteRecord = (id) => del(`/records/${id}`)
