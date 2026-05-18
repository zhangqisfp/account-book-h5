<template>
  <view class="page stat-page">
    <view class="filter-bar">
      <u-subsection
        :list="typeList"
        :current="typeIndex"
        active-color="#2979ff"
        @change="onTypeChange"
      />
    </view>

    <view class="card">
      <view class="card__title">月度趋势（近6个月）</view>
      <view class="legend">
        <view class="legend__item">
          <view class="legend__dot income" />
          <text>收入</text>
        </view>
        <view class="legend__item">
          <view class="legend__dot expense" />
          <text>支出</text>
        </view>
      </view>
      <MonthlyTrendChart :trend-data="trendData" />
    </view>

    <view class="card">
      <view class="card__title">分类占比</view>
      <CategoryPieChart :chart-data="pieData" />
      <view class="category-legend">
        <view v-for="(item, index) in categoryLegend" :key="item.name" class="category-legend__row">
          <view
            class="category-legend__dot"
            :style="{ background: legendColors[index % legendColors.length] }"
          />
          <text class="category-legend__name">{{ item.name }}</text>
          <text class="category-legend__percent">{{ item.percent }}%</text>
          <text class="category-legend__amount">¥{{ item.amountText }}</text>
        </view>
      </view>
    </view>

    <u-loading-page :loading="loading" />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import MonthlyTrendChart from '../../components/MonthlyTrendChart.vue'
import CategoryPieChart from '../../components/CategoryPieChart.vue'
import { getMonthlyStats, getCategoryStats } from '../../api/stat.js'
import { RECORD_TYPE } from '../../utils/constants.js'
import { centsToYuan, getCurrentYearMonth } from '../../utils/format.js'
import { setPageShowCallback } from '../../utils/pageHook.js'

const typeList = ['支出', '收入']
const typeIndex = ref(0)
const loading = ref(false)
const trendData = ref([])
const categoryStats = ref([])

const legendColors = ['#2979ff', '#19be6b', '#ff9900', '#fa3534', '#9c26b0', '#00bcd4', '#795548']

const statType = computed(() =>
  typeIndex.value === 0 ? RECORD_TYPE.EXPENSE : RECORD_TYPE.INCOME
)

const pieData = computed(() =>
  categoryStats.value.map((item) => ({
    name: item.name,
    value: item.total
  }))
)

const categoryLegend = computed(() => {
  const total = categoryStats.value.reduce((sum, item) => sum + item.total, 0)
  return categoryStats.value.map((item) => ({
    name: item.name,
    percent: total ? ((item.total / total) * 100).toFixed(1) : '0.0',
    amountText: centsToYuan(item.total)
  }))
})

/** 获取近6个月年月列表 */
const getRecentMonths = (count) => {
  const { year, month } = getCurrentYearMonth()
  const list = []
  let y = year
  let m = month
  for (let i = 0; i < count; i++) {
    list.unshift({ year: y, month: m, label: `${m}月` })
    m -= 1
    if (m < 1) {
      m = 12
      y -= 1
    }
  }
  return list
}

/** 加载趋势与分类数据 */
const loadStats = async () => {
  try {
    loading.value = true
    const months = getRecentMonths(6)
    const { year, month } = getCurrentYearMonth()

    const [trendResults, categoryResult] = await Promise.all([
      Promise.all(
        months.map((item) =>
          getMonthlyStats({ year: item.year, month: item.month }).then((data) => ({
            label: item.label,
            income: data.income,
            expense: data.expense
          }))
        )
      ),
      getCategoryStats({ year, month, type: statType.value })
    ])

    trendData.value = trendResults
    categoryStats.value = categoryResult || []
  } catch (err) {
    uni.showToast({ title: err.message || '加载统计失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

/** 切换统计类型 */
const onTypeChange = (index) => {
  typeIndex.value = index
  loadStats()
}

const PAGE_KEY = 'stat'

setPageShowCallback(PAGE_KEY, loadStats)
</script>

<script>
import { runPageShowCallback } from '../../utils/pageHook.js'

export default {
  onShow() {
    runPageShowCallback('stat')
  }
}
</script>

<style scoped>
.stat-page {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
  padding: 24rpx;
  padding-bottom: 48rpx;
}

.filter-bar {
  width: 100%;
  margin-bottom: 24rpx;
}

.card {
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  box-sizing: border-box;
  background: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.card__title {
  font-size: 30rpx;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16rpx;
}

.legend {
  display: flex;
  gap: 32rpx;
  margin-bottom: 8rpx;
}

.legend__item {
  display: flex;
  align-items: center;
  font-size: 24rpx;
  color: #909399;
}

.legend__dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 8rpx;
  margin-right: 8rpx;
}

.legend__dot.income {
  background: #19be6b;
}

.legend__dot.expense {
  background: #fa3534;
}

.category-legend {
  margin-top: 24rpx;
}

.category-legend__row {
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f5f6f8;
  font-size: 26rpx;
  box-sizing: border-box;
}

.category-legend__dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 8rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}

.category-legend__name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #303133;
}

.category-legend__percent {
  flex-shrink: 0;
  width: 88rpx;
  text-align: right;
  color: #909399;
}

.category-legend__amount {
  flex-shrink: 0;
  width: 120rpx;
  text-align: right;
  color: #606266;
  font-weight: 500;
}
</style>
