/** 按页面 key 注册 onShow / onReachBottom，避免 Tab 页互相覆盖 */
const onShowCallbacks = {}
const onReachBottomCallbacks = {}

export const setPageShowCallback = (pageKey, fn) => {
  onShowCallbacks[pageKey] = fn
}

export const setReachBottomCallback = (pageKey, fn) => {
  onReachBottomCallbacks[pageKey] = fn
}

export const runPageShowCallback = (pageKey) => {
  const fn = onShowCallbacks[pageKey]
  if (typeof fn === 'function') {
    return fn()
  }
}

export const runReachBottomCallback = (pageKey) => {
  const fn = onReachBottomCallbacks[pageKey]
  if (typeof fn === 'function') {
    return fn()
  }
}
