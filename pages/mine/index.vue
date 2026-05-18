<template>
  <view class="page mine-page">
    <view class="profile-card">
      <u-avatar :text="avatarText" size="64" bg-color="#2979ff" />
      <view class="profile-card__info">
        <text class="profile-card__name">{{ userStore.username || '用户' }}</text>
        <text class="profile-card__email">{{ userStore.userInfo?.email || '' }}</text>
      </view>
    </view>

    <u-cell-group :border="false" class="menu-group">
      <u-cell title="用户名" :value="userStore.username" />
      <u-cell title="邮箱" :value="userStore.userInfo?.email || '-'" />
    </u-cell-group>

    <view class="logout-wrap">
      <u-button type="error" plain text="退出登录" @click="handleLogout" />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '../../store/user.js'

const userStore = useUserStore()

const avatarText = computed(() => {
  const name = userStore.username
  return name ? name.charAt(0).toUpperCase() : 'U'
})

/** 退出登录 */
const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        uni.reLaunch({ url: '/pages/login/index' })
      }
    }
  })
}
</script>

<style scoped>
.mine-page {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
  padding: 24rpx;
}

.profile-card {
  display: flex;
  align-items: center;
  padding: 40rpx 32rpx;
  background: #ffffff;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
}

.profile-card__info {
  margin-left: 24rpx;
  flex: 1;
}

.profile-card__name {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #303133;
}

.profile-card__email {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  color: #909399;
}

.menu-group {
  border-radius: 16rpx;
  overflow: hidden;
}

.logout-wrap {
  margin-top: 64rpx;
  padding: 0 16rpx;
}
</style>
