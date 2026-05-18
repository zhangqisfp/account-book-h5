<template>
  <view class="record-item">
    <view class="record-item__icon">{{ iconText }}</view>
    <view class="record-item__main">
      <view class="record-item__title">{{ categoryName }}</view>
      <view class="record-item__meta">
        <text class="record-item__date">{{ dateText }}</text>
        <text v-if="note" class="record-item__note">{{ note }}</text>
      </view>
    </view>
    <view :class="['record-item__amount', isIncome ? 'income' : 'expense']">
      {{ amountPrefix }}{{ amountText }}
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { RECORD_TYPE } from '../utils/constants.js'
import { centsToYuan, formatRecordDate, getCategoryIcon } from '../utils/format.js'

const props = defineProps({
  record: {
    type: Object,
    required: true
  }
})

const isIncome = computed(() => props.record.type === RECORD_TYPE.INCOME)

const categoryName = computed(() => {
  const cat = props.record.categoryId
  return typeof cat === 'object' ? cat.name : '未分类'
})

const iconText = computed(() => {
  const cat = props.record.categoryId
  const key = typeof cat === 'object' ? cat.icon : ''
  return getCategoryIcon(key)
})

const amountText = computed(() => centsToYuan(props.record.amount))

const amountPrefix = computed(() => (isIncome.value ? '+' : '-'))

const dateText = computed(() => formatRecordDate(props.record.date))

const note = computed(() => props.record.note || '')
</script>

<style scoped>
.record-item {
  display: flex;
  align-items: center;
  padding: 28rpx 32rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #f0f0f0;
}

.record-item__icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  background: #f5f6f8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  flex-shrink: 0;
}

.record-item__main {
  flex: 1;
  margin-left: 24rpx;
  overflow: hidden;
}

.record-item__title {
  font-size: 30rpx;
  color: #303133;
  font-weight: 500;
}

.record-item__meta {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #909399;
}

.record-item__note {
  margin-left: 16rpx;
}

.record-item__amount {
  font-size: 32rpx;
  font-weight: 600;
  flex-shrink: 0;
}

.record-item__amount.income {
  color: #19be6b;
}

.record-item__amount.expense {
  color: #fa3534;
}
</style>
