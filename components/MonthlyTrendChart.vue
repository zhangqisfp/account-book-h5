<template>
  <view class="trend-chart">
    <canvas
      canvas-id="trendCanvas"
      id="trendCanvas"
      class="trend-chart__canvas"
      :style="canvasStyle"
    />
  </view>
</template>

<script setup>
import { ref, watch, onMounted, computed, getCurrentInstance } from 'vue'

const props = defineProps({
  trendData: {
    type: Array,
    default: () => []
  }
})

const canvasWidth = ref(0)
const canvasHeight = ref(0)
let ctx = null

const canvasStyle = computed(() => {
  if (!canvasWidth.value) {
    return { width: '100%', height: '360rpx' }
  }
  return {
    width: `${canvasWidth.value}px`,
    height: `${canvasHeight.value}px`,
    maxWidth: '100%'
  }
})

/** 获取画布可用最大宽度 */
const getMaxCanvasWidth = (containerWidth) => {
  const sys = uni.getSystemInfoSync()
  const windowWidth = sys.windowWidth || containerWidth
  return Math.floor(Math.min(containerWidth, windowWidth))
}

/** 绘制月度趋势柱状图 */
const drawChart = () => {
  if (!ctx || !props.trendData.length || !canvasWidth.value) {
    return
  }
  const w = canvasWidth.value
  const h = canvasHeight.value
  const padding = { top: 24, right: 12, bottom: 36, left: 12 }
  const chartW = w - padding.left - padding.right
  const chartH = h - padding.top - padding.bottom

  const maxVal = Math.max(
    ...props.trendData.map((d) => Math.max(d.income, d.expense)),
    1
  )

  ctx.clearRect(0, 0, w, h)
  const barGroupW = chartW / props.trendData.length
  const barW = Math.min(16, Math.max(6, barGroupW / 4))

  props.trendData.forEach((item, index) => {
    const centerX = padding.left + barGroupW * index + barGroupW / 2
    const incomeH = (item.income / maxVal) * chartH
    const expenseH = (item.expense / maxVal) * chartH
    const baseY = padding.top + chartH

    ctx.setFillStyle('#19be6b')
    ctx.fillRect(centerX - barW - 2, baseY - incomeH, barW, incomeH)

    ctx.setFillStyle('#fa3534')
    ctx.fillRect(centerX + 2, baseY - expenseH, barW, expenseH)

    ctx.setFillStyle('#909399')
    ctx.setFontSize(10)
    ctx.setTextAlign('center')
    ctx.fillText(item.label, centerX, h - 8)
  })

  ctx.draw()
}

/** 初始化画布尺寸与上下文 */
const initCanvas = () => {
  const instance = getCurrentInstance()
  uni.createSelectorQuery()
    .in(instance)
    .select('.trend-chart')
    .boundingClientRect((rect) => {
      if (rect && rect.width) {
        canvasWidth.value = getMaxCanvasWidth(rect.width)
        canvasHeight.value = Math.round(canvasWidth.value * 0.55)
      }
      ctx = uni.createCanvasContext('trendCanvas', instance)
      drawChart()
    })
    .exec()
}

watch(
  () => props.trendData,
  () => {
    if (ctx && canvasWidth.value) {
      drawChart()
    }
  },
  { deep: true }
)

onMounted(() => {
  setTimeout(initCanvas, 150)
})
</script>

<style scoped>
.trend-chart {
  width: 100%;
  max-width: 100%;
  height: 360rpx;
  overflow: hidden;
}

.trend-chart__canvas {
  display: block;
  max-width: 100%;
}
</style>
