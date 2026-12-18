<template>
 <view class="login">
   <view class="page-toast" :style="{ display: toastVisible ? 'flex' : 'none' }">
     <view class="page-toast-content">{{ toastText }}</view>
   </view>
   <view class="login-bar">登录</view>
   <view class="login-title">
     <image src="/static/logo.png"></image>
     <view>煮面机产线助手</view>
   </view>
   <view class="login-inp">
     <u-input v-model="params.phone" placeholder="请输入账号" border="none">
       <template #prefix>
         <u-icon class="mr10" name="account-fill" size="22"></u-icon>
       </template>
     </u-input>
   </view>
   <view class="login-inp">
     <u-input v-model="params.password" placeholder="请输入密码" border="none" type="password">
       <template #prefix>
         <u-icon class="mr10" name="lock-fill" size="22"></u-icon>
       </template>
     </u-input>
   </view>
   <view class="mt20">
     <u-checkbox v-model:checked="check" label="记住密码" labelColor="#848688" usedAlone></u-checkbox>
   </view>
   <u-button class="mt100" type="primary" @click="login">登录</u-button>

 </view>
</template>

<script setup>
import {ref,onMounted,} from 'vue'
import { onLoad,onShow,onUnload } from '@dcloudio/uni-app'
import {userLogin} from "@/request/api/user";

const check=ref(false)
const params=ref({
  phone:"",
  password:""
})
onLoad(()=>{
  console.log(123)
  const saved = uni.getStorageSync('loginInfo')
  if (saved?.phone) {
    params.value.phone = saved.phone
    params.value.password = saved.password || ''
    check.value = true
  }
})
onShow(() => {
  console.log('登录页 onShow, uni.$showToast =', uni.$showToast)
})
const login=()=>{
  if (!params.value.phone.trim()) {
    uni.showToast({ title: '请输入手机号', icon: 'none' })
    return
  }
  if (!params.value.password.trim()) {
    uni.showToast({ title: '请输入密码', icon: 'none' })
    return
  }

  if (check.value) {
    uni.setStorageSync('loginInfo', {
      phone: params.value.phone,
      password: params.value.password
    })
  } else {
    uni.removeStorageSync('loginInfo')
  }
  userLogin(params.value).then(res=>{
    if(res.success){
      uni.setStorageSync('token',res.data.token)
      uni.setStorageSync('userInfo',res.data)
      uni.reLaunch({
        url:"/pages/index/index"
      })
    }
  })
}
//blur与键盘收起冲突 toast一闪而过
const toastVisible = ref(false)
const toastText = ref('')
let toastTimer = null

const showToast = (msg, duration = 2000) => {
  console.log('showToast 被调用, msg:', msg)

  if (toastTimer) {
    clearTimeout(toastTimer)
    toastTimer = null
  }

  toastText.value = typeof msg === 'string' ? msg : String(msg || '提示')
  toastVisible.value = true
  console.log('toastVisible.value =', toastVisible.value)

  toastTimer = setTimeout(() => {
    toastVisible.value = false
    toastText.value = ''
    toastTimer = null
    console.log('Toast 已关闭')
  }, duration)
}

// ========== 挂载到全局，供 request.js 调用 ==========
onMounted(() => {
  uni.$showToast = showToast
  console.log('✅ uni.$showToast 挂载成功（页面级）')
})
onUnload(() => {
  // 页面卸载时清理全局 Toast 方法
  if (uni.$showToast) {
    delete uni.$showToast
    console.log('🗑️ uni.$showToast 已清理')
  }
})
</script>

<style scoped lang="scss">
.login{
  padding: 106rpx 60rpx 0 60rpx;
  box-sizing: border-box;
  background-color: #F0F4F7;
  height: 100vh;
  &-bar{
    font-size: 36rpx;
    font-weight: bold;
    text-align: center;
  }
  &-title{
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 36rpx;
    font-weight: bold;
    margin-top: 130rpx;
    image{
      width: 168rpx;
      height: 105rpx;
    }
    &>view{
      margin-left: 20rpx;
    }
  }
  &-inp{
    background-color: white;
    border-radius: 10rpx;
    box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.08);
    padding: 20rpx 30rpx;
    margin-top: 50rpx;
  }
}
</style>