import { CATEGORY_ICON_MAP } from './constants.js'

/** 分转元（展示） */
export const centsToYuan = (cents) => {
  const num = Number(cents) || 0
  return (num / 100).toFixed(2)
}

/** 元转分（提交） */
export const yuanToCents = (yuan) => {
  return Math.round(Number(yuan) * 100)
}

/** 获取当前年月 */
export const getCurrentYearMonth = () => {
  const now = new Date()
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1
  }
}

/** 格式化为 ISO 日期（当天 00:00 UTC） */
export const toISODate = (dateStr) => {
  const parts = dateStr.split('-')
  const y = Number(parts[0])
  const m = Number(parts[1]) - 1
  const d = Number(parts[2])
  return new Date(Date.UTC(y, m, d)).toISOString()
}

/** 格式化列表展示日期 */
export const formatRecordDate = (isoDate) => {
  const d = new Date(isoDate)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${m}-${day}`
}

/** 获取分类展示图标 */
export const getCategoryIcon = (iconKey) => {
  return CATEGORY_ICON_MAP[iconKey] || '📦'
}
