<template>
  <view class="pie-chart">
    <canvas
      v-if="size > 0"
      canvas-id="pieCanvas"
      id="pieCanvas"
      class="pie-chart__canvas"
      :style="canvasStyle"
    />
    <view v-if="!chartData.length" class="pie-chart__empty">
      <u-empty mode="data" text="暂无数据" />
    </view>
  </view>
</template>

<script setup>
import { ref, watch, onMounted, computed, getCurrentInstance } from 'vue'

const props = defineProps({
  chartData: {
    type: Array,
    default: () => []
  },
  colors: {
    type: Array,
    default: () => ['#2979ff', '#19be6b', '#ff9900', '#fa3534', '#9c26b0', '#00bcd4', '#795548']
  }
})

const size = ref(0)
let ctx = null

const PIE_COLORS = ['#2979ff', '#19be6b', '#ff9900', '#fa3534', '#9c26b0', '#00bcd4', '#795548']

const canvasStyle = computed(() => ({
  width: `${size.value}px`,
  height: `${size.value}px`,
  maxWidth: '100%'
}))

/** 获取画布可用最大宽度 */
const getMaxCanvasSize = (containerWidth) => {
  const sys = uni.getSystemInfoSync()
  const windowWidth = sys.windowWidth || containerWidth
  const maxW = Math.min(containerWidth, windowWidth)
  return Math.floor(Math.min(maxW, 280))
}

/** 绘制饼图 */
const drawPie = () => {
  if (!ctx || !props.chartData.length || !size.value) {
    return
  }
  const s = size.value
  const cx = s / 2
  const cy = s / 2
  const radius = s / 2 - 16
  const total = props.chartData.reduce((sum, item) => sum + item.value, 0)
  if (total <= 0) {
    return
  }

  ctx.clearRect(0, 0, s, s)
  let startAngle = -Math.PI / 2

  props.chartData.forEach((item, index) => {
    const sliceAngle = (item.value / total) * Math.PI * 2
    const color = props.colors[index] || PIE_COLORS[index % PIE_COLORS.length]

    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle)
    ctx.closePath()
    ctx.setFillStyle(color)
    ctx.fill()

    startAngle += sliceAngle
  })

  ctx.beginPath()
  ctx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2)
  ctx.setFillStyle('#ffffff')
  ctx.fill()

  ctx.draw()
}

/** 初始化画布 */
const initCanvas = () => {
  const instance = getCurrentInstance()
  uni.createSelectorQuery()
    .in(instance)
    .select('.pie-chart')
    .boundingClientRect((rect) => {
      if (rect && rect.width) {
        size.value = getMaxCanvasSize(rect.width)
      }
      ctx = uni.createCanvasContext('pieCanvas', instance)
      drawPie()
    })
    .exec()
}

watch(
  () => props.chartData,
  () => {
    if (ctx && size.value) {
      drawPie()
    }
  },
  { deep: true }
)

onMounted(() => {
  setTimeout(initCanvas, 150)
})
</script>

<style scoped>
.pie-chart {
  width: 100%;
  max-width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 320rpx;
  overflow: hidden;
  position: relative;
}

.pie-chart__canvas {
  display: block;
  max-width: 100%;
}

.pie-chart__empty {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
