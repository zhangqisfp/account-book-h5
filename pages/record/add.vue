<template>
  <view class="page add-page">
    <u-subsection
      :list="typeList"
      :current="typeIndex"
      active-color="#2979ff"
      @change="onTypeChange"
    />

    <view class="amount-box">
      <text class="amount-box__symbol">¥</text>
      <u-input
        :key="'amount-' + formKey"
        :value="amountYuan"
        type="digit"
        placeholder="0.00"
        border="none"
        input-align="center"
        font-size="56"
        :custom-style="{ fontSize: '56rpx', fontWeight: '600' }"
        @input="amountYuan = $event"
      />
    </view>

    <u-cell-group :border="false" class="form-group">
      <u-cell
        title="分类"
        :value="selectedCategoryName || '请选择'"
        is-link
        @click="showCategoryPicker = true"
      />
      <picker mode="date" :value="recordDate" :end="maxDate" @change="onDateChange">
        <u-cell title="日期" :value="recordDate" is-link />
      </picker>
      <u-cell title="备注">
        <template #value>
          <u-input
            :key="'note-' + formKey"
            :value="note"
            placeholder="选填"
            border="none"
            input-align="right"
            @input="note = $event"
          />
        </template>
      </u-cell>
    </u-cell-group>

    <view class="submit-wrap">
      <u-button type="primary" text="保存" :loading="submitting" @tap="handleSubmit" />
    </view>

    <u-popup :show="showCategoryPicker" mode="bottom" round="16" @close="showCategoryPicker = false">
      <view class="picker-panel">
        <view class="picker-panel__title">选择分类</view>
        <view class="category-grid">
          <view
            v-for="item in categoryList"
            :key="item._id"
            :class="['category-item', selectedCategoryId === item._id ? 'active' : '']"
            @click="selectCategory(item)"
          >
            <text class="category-item__icon">{{ getCategoryIcon(item.icon) }}</text>
            <text class="category-item__name">{{ item.name }}</text>
          </view>
        </view>
      </view>
    </u-popup>

  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { getCategories } from '../../api/category.js'
import { createRecord } from '../../api/record.js'
import { RECORD_TYPE } from '../../utils/constants.js'
import { yuanToCents, toISODate, getCategoryIcon } from '../../utils/format.js'
import { setPageShowCallback } from '../../utils/pageHook.js'

const typeList = ['支出', '收入']
const typeIndex = ref(0)
const amountYuan = ref('')
const note = ref('')
const categoryList = ref([])
const selectedCategoryId = ref('')
const showCategoryPicker = ref(false)
const submitting = ref(false)
/** 用于强制刷新 u-input，解决 Vue3 下清空 value 不生效 */
const formKey = ref(0)

const today = new Date()
const recordDate = ref(formatDateStr(today))
const maxDate = ref(formatDateStr(today))

/** 格式化日期字符串 YYYY-MM-DD */
function formatDateStr(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const recordType = computed(() =>
  typeIndex.value === 0 ? RECORD_TYPE.EXPENSE : RECORD_TYPE.INCOME
)

const selectedCategoryName = computed(() => {
  const found = categoryList.value.find((c) => c._id === selectedCategoryId.value)
  return found?.name || ''
})

/** 清空金额、备注、分类（切换收支类型时） */
const clearFormFields = () => {
  amountYuan.value = ''
  note.value = ''
  selectedCategoryId.value = ''
  formKey.value += 1
}

/** 重置整页表单（进入记账 Tab / 保存成功后） */
const resetForm = () => {
  submitting.value = false
  clearFormFields()
  const now = new Date()
  recordDate.value = formatDateStr(now)
  maxDate.value = formatDateStr(now)
}

/** 切换收支类型 */
const onTypeChange = (index) => {
  typeIndex.value = index
  clearFormFields()
  loadCategories()
}

/** 加载分类 */
const loadCategories = async () => {
  try {
    const list = await getCategories({ type: recordType.value })
    categoryList.value = list || []
    if (list.length && !selectedCategoryId.value) {
      selectedCategoryId.value = list[0]._id
    }
  } catch (err) {
    uni.showToast({ title: err.message || '加载分类失败', icon: 'none' })
  }
}

/** 选择分类 */
const selectCategory = (item) => {
  selectedCategoryId.value = item._id
  showCategoryPicker.value = false
}

/** 选择日期（原生 picker，兼容 H5 / 微信小程序） */
const onDateChange = (e) => {
  recordDate.value = e.detail.value
}

/** 提交记账 */
const handleSubmit = async () => {
  if (submitting.value) {
    return
  }
  submitting.value = true
  const cents = yuanToCents(amountYuan.value)
  if (!cents || cents < 1) {
    submitting.value = false
    uni.showToast({ title: '请输入有效金额', icon: 'none' })
    return
  }
  if (!selectedCategoryId.value) {
    submitting.value = false
    uni.showToast({ title: '请选择分类', icon: 'none' })
    return
  }
  try {
    await createRecord({
      type: recordType.value,
      amount: cents,
      categoryId: selectedCategoryId.value,
      date: toISODate(recordDate.value),
      note: note.value.trim()
    })
    uni.showToast({ title: '记账成功', icon: 'success' })
    resetForm()
    uni.switchTab({ url: '/pages/index/index' })
  } catch (err) {
    uni.showToast({ title: err.message || '保存失败', icon: 'none' })
    submitting.value = false
  }
}

const PAGE_KEY = 'record-add'

/** 进入记账页：重置表单并加载分类 */
const initPage = () => {
  resetForm()
  loadCategories()
}

setPageShowCallback(PAGE_KEY, initPage)
</script>

<script>
import { runPageShowCallback } from '../../utils/pageHook.js'

export default {
  onShow() {
    runPageShowCallback('record-add')
  }
}
</script>

<style scoped>
.add-page {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
  padding: 24rpx;
}

.amount-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  box-sizing: border-box;
  margin: 48rpx 0;
  padding: 24rpx;
  background: #ffffff;
  border-radius: 16rpx;
}

.amount-box__symbol {
  font-size: 48rpx;
  color: #303133;
  margin-right: 8rpx;
}

.form-group {
  width: 100%;
  max-width: 100%;
  margin-top: 24rpx;
  border-radius: 16rpx;
  overflow: hidden;
  box-sizing: border-box;
}

.submit-wrap {
  width: 100%;
  max-width: 100%;
  margin-top: 64rpx;
  padding: 0;
  box-sizing: border-box;
}

.picker-panel {
  padding: 32rpx;
  max-height: 70vh;
}

.picker-panel__title {
  text-align: center;
  font-size: 32rpx;
  font-weight: 600;
  margin-bottom: 32rpx;
}

.category-grid {
  display: flex;
  flex-wrap: wrap;
}

.category-item {
  width: 25%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx 0;
  border-radius: 12rpx;
}

.category-item.active {
  background: #ecf5ff;
}

.category-item__icon {
  font-size: 48rpx;
}

.category-item__name {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #606266;
}
</style>
