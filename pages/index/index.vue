<template>
  <view class="page home-page">
    <view class="summary-card">
      <view class="summary-card__header">
        <text class="summary-card__month">{{ monthLabel }}</text>
      </view>
      <view class="summary-card__body">
        <view class="summary-card__item">
          <text class="summary-card__label">收入</text>
          <text class="summary-card__value income">¥{{ incomeText }}</text>
        </view>
        <view class="summary-card__divider" />
        <view class="summary-card__item">
          <text class="summary-card__label">支出</text>
          <text class="summary-card__value expense">¥{{ expenseText }}</text>
        </view>
        <view class="summary-card__divider" />
        <view class="summary-card__item">
          <text class="summary-card__label">结余</text>
          <text class="summary-card__value">{{ balanceText }}</text>
        </view>
      </view>
    </view>

    <view class="section-title">
      <text>本月账单</text>
      <u-loading-icon v-if="loading" size="28" />
    </view>

    <view v-if="!loading && !recordList.length" class="empty-wrap">
      <u-empty mode="list" text="暂无记录，去记一笔吧" />
    </view>

    <view v-else class="record-list">
      <RecordListItem
        v-for="item in recordList"
        :key="item._id"
        :record="item"
      />
    </view>

    <u-loadmore
      v-if="recordList.length > 0"
      :status="loadStatus"
      margin-top="24"
      margin-bottom="24"
    />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import RecordListItem from '../../components/RecordListItem.vue'
import { getRecords } from '../../api/record.js'
import { getMonthlyStats } from '../../api/stat.js'
import { centsToYuan, getCurrentYearMonth } from '../../utils/format.js'
import { setPageShowCallback, setReachBottomCallback } from '../../utils/pageHook.js'

const { year, month } = getCurrentYearMonth()

const loading = ref(false)
const recordList = ref([])
const page = ref(1)
const total = ref(0)
const monthlyStats = ref({ income: 0, expense: 0, balance: 0 })

const monthLabel = computed(() => `${year}年${month}月`)
const incomeText = computed(() => centsToYuan(monthlyStats.value.income))
const expenseText = computed(() => centsToYuan(monthlyStats.value.expense))
const balanceText = computed(() => centsToYuan(monthlyStats.value.balance))

const loadStatus = computed(() => {
  if (loading.value) {
    return 'loading'
  }
  if (recordList.value.length >= total.value) {
    return 'nomore'
  }
  return 'loadmore'
})

/** 加载月度汇总 */
const loadMonthlyStats = async () => {
  try {
    const data = await getMonthlyStats({ year, month })
    monthlyStats.value = data
  } catch (err) {
    uni.showToast({ title: err.message || '加载统计失败', icon: 'none' })
  }
}

/** 加载记录列表 */
const loadRecords = async (reset = false) => {
  if (loading.value) {
    return
  }
  try {
    loading.value = true
    if (reset) {
      page.value = 1
    }
    const data = await getRecords({
      year,
      month,
      page: page.value,
      limit: 20
    })
    const list = data.list || []
    total.value = data.pagination?.total || 0
    if (reset) {
      recordList.value = list
    } else {
      recordList.value = recordList.value.concat(list)
    }
  } catch (err) {
    uni.showToast({ title: err.message || '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/** 刷新页面数据 */
const refreshData = async () => {
  await Promise.all([loadMonthlyStats(), loadRecords(true)])
}

/** 上拉加载更多 */
const loadMoreRecords = async () => {
  if (recordList.value.length >= total.value || loading.value) {
    return
  }
  page.value += 1
  await loadRecords(false)
}

const PAGE_KEY = 'index'

setPageShowCallback(PAGE_KEY, refreshData)
setReachBottomCallback(PAGE_KEY, loadMoreRecords)
</script>

<script>
import { runPageShowCallback, runReachBottomCallback } from '../../utils/pageHook.js'

const PAGE_KEY = 'index'

export default {
  onShow() {
    runPageShowCallback(PAGE_KEY)
  },
  async onPullDownRefresh() {
    await runPageShowCallback(PAGE_KEY)
    uni.stopPullDownRefresh()
  },
  onReachBottom() {
    runReachBottomCallback(PAGE_KEY)
  }
}
</script>

<style scoped>
.home-page {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
  padding-bottom: 32rpx;
}

.summary-card {
  margin: 24rpx;
  padding: 32rpx;
  border-radius: 16rpx;
  background: linear-gradient(135deg, #2979ff, #5cadff);
  color: #ffffff;
}

.summary-card__header {
  margin-bottom: 24rpx;
}

.summary-card__month {
  font-size: 28rpx;
  opacity: 0.9;
}

.summary-card__body {
  display: flex;
  align-items: center;
}

.summary-card__item {
  flex: 1;
  text-align: center;
}

.summary-card__divider {
  width: 1rpx;
  height: 64rpx;
  background: rgba(255, 255, 255, 0.35);
}

.summary-card__label {
  display: block;
  font-size: 24rpx;
  opacity: 0.85;
}

.summary-card__value {
  display: block;
  margin-top: 12rpx;
  font-size: 32rpx;
  font-weight: 600;
}

.summary-card__value.income,
.summary-card__value.expense {
  color: #ffffff;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 32rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
}

.empty-wrap {
  padding: 80rpx 0;
}

.record-list {
  margin: 0 24rpx;
  border-radius: 16rpx;
  overflow: hidden;
}
</style>
