<template>
  <view class="page login-page">
    <u-status-bar />
    <view class="login-header">
      <text class="login-header__title">悠悠记账本</text>
      <text class="login-header__desc">{{ isRegister ? '创建账号' : '欢迎回来' }}</text>
    </view>

    <view class="login-form">
      <u-form label-position="top" :label-width="labelWidth">
        <u-form-item v-if="isRegister" label="用户名">
          <u-input
            :value="username"
            placeholder="请输入用户名"
            clearable
            @input="username = $event"
          />
        </u-form-item>
        <u-form-item label="邮箱">
          <u-input
            :value="email"
            placeholder="请输入邮箱"
            clearable
            @input="email = $event"
          />
        </u-form-item>
        <u-form-item label="密码">
          <u-input
            :value="password"
            password
            placeholder="至少6位密码"
            clearable
            @input="password = $event"
          />
        </u-form-item>
      </u-form>

      <u-button
        type="primary"
        :text="isRegister ? '注册' : '登录'"
        :loading="loading"
        custom-style="margin-top: 48rpx"
        @click="handleSubmit"
      />

      <view class="switch-mode" @click="toggleMode">
        <text>{{ isRegister ? '已有账号？去登录' : '没有账号？去注册' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '../../store/user.js'

const userStore = useUserStore()

const isRegister = ref(false)
const username = ref('')
const email = ref('')
const password = ref('')
const loading = ref(false)
/** 顶栏标签需足够宽，避免 uView 默认 45px 导致「用户名」换行 */
const labelWidth = '100%'

/** 切换登录/注册 */
const toggleMode = () => {
  isRegister.value = !isRegister.value
}

/** 提交登录或注册 */
const handleSubmit = async () => {
  if (!email.value.trim() || !password.value) {
    uni.showToast({ title: '请填写邮箱和密码', icon: 'none' })
    return
  }
  if (isRegister.value && !username.value.trim()) {
    uni.showToast({ title: '请填写用户名', icon: 'none' })
    return
  }
  if (password.value.length < 6) {
    uni.showToast({ title: '密码至少6位', icon: 'none' })
    return
  }

  try {
    loading.value = true
    if (isRegister.value) {
      await userStore.register(
        username.value.trim(),
        email.value.trim(),
        password.value
      )
    } else {
      await userStore.login(email.value.trim(), password.value)
    }
    uni.showToast({ title: isRegister.value ? '注册成功' : '登录成功', icon: 'success' })
    setTimeout(() => {
      uni.switchTab({ url: '/pages/index/index' })
    }, 400)
  } catch (err) {
    uni.showToast({ title: err.message || '操作失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  padding: 48rpx 40rpx;
  background: linear-gradient(180deg, #ecf5ff 0%, #f5f6f8 40%);
}

.login-header {
  margin: 80rpx 0 64rpx;
}

.login-header__title {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
  color: #2979ff;
}

.login-header__desc {
  display: block;
  margin-top: 16rpx;
  font-size: 28rpx;
  color: #909399;
}

.login-form {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 40rpx 32rpx;
}

.switch-mode {
  margin-top: 32rpx;
  text-align: center;
  font-size: 26rpx;
  color: #2979ff;
}

/* 顶栏模式下标签占满一行且不换行 */
.login-form :deep(.u-form-item__body__left__content__label) {
  white-space: nowrap;
}
</style>
