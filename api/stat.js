import { get } from '../utils/request.js'

/** 月度收支统计 */
export const getMonthlyStats = (params) => get('/stats/monthly', params)

/** 分类占比统计 */
export const getCategoryStats = (params) => get('/stats/category', params)
