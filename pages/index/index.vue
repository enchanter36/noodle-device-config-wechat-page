<template>
  <view class="index" @click="show=false">
    <view class="page-toast" :style="{ display: toastVisible ? 'flex' : 'none' }">
      <view class="page-toast-content">{{ toastText }}</view>
    </view>
    <view class="index-bar-title" @click.prevent>
        <u-icon name="list" size="28" class="index-bar-icon"  @click.stop="show = !show"></u-icon>
        <view class="drop" v-if="show" @click.stop>
          <view class="fs" @click="toBindRecord">
            <u-icon class="mr10" name="order" color="#ffffff" size="24"></u-icon>
            绑定记录
          </view>
          <u-divider></u-divider>
          <view class="fs" @click="logout">
            <u-icon class="mr10" name="share-square" color="#ffffff" size="24"></u-icon>
            退出登录
          </view>
        </view>
      煮面机产线助手
    </view>
    <view class="card mt40">
      <view class="fb">
        <view class="bold f26">控制器IMEI号</view>
        <view class="f26" style="color: #1474D0" @click="imageShow=true;type=1">示例图</view>
      </view>
      <view class="inp-bg mt30">
        <u-input v-model="imei" confirmType="search" placeholder="控制器IMEI" border="none" @confirm="handleConfirm()" @blur="handleConfirm()">
          <template #suffix>
            <u-icon name="scan" size="28" @click.stop="handleScanImei()"></u-icon>
          </template>
        </u-input>
      </view>
      <view v-if="imei&&deviceInfo.imei">
        <view class="fb f28 mt20">
          <view class="fs">
            <view class="index-label">上传时间</view>
            <view v-if="deviceInfo.reportAt">{{deviceInfo.reportAt}}</view>
          </view>
          <view>
            <view class="control-btn"  @click="getDeviceInfo()">数据更新</view>
          </view>
        </view>
        <view class="fb f28 mt20">
          <view class="fs">
            <view class="index-label">开机状态</view>
            <view class="index-success" v-if="deviceInfo.power===1">开机</view>
            <view class="index-warning" v-else-if="deviceInfo.power===0">关机</view>
          </view>
          <view>
            <view v-if="deviceInfo.power===0" class="control-btn"  @click="changePower(1)">开机</view>
            <view v-else-if="deviceInfo.power===1" class="control-btn" @click="changePower(0)">关机</view>
          </view>
        </view>
        <view class="fb f28 mt20">
          <view class="fs">
            <view class="index-label">锁机状态</view>
            <view class="index-success" v-if="deviceInfo.lock===0">未锁机</view>
            <view class="index-warning" v-else-if="deviceInfo.lock===1">锁机</view>
            <view class="index-warning" v-else-if="deviceInfo.lock===2">只锁模式</view>
          </view>
          <view class="fs" style="gap: 5rpx">
            <view class="control-btn" @click="changeLock('lock')">锁机</view>
            <view class="control-btn" @click="changeLock('unlock')">解锁</view>
            <view class="control-btn" @click="changeLock('partial')">只锁模式</view>
<!--            <u-button type="primary" size="small">锁机</u-button>-->
<!--            <u-button type="primary" size="small">解锁</u-button>-->
<!--            <u-button type="primary" size="small">只锁模式</u-button>-->
          </view>
        </view>
        <view class="fs f28 mt20 af">
          <view class="index-label">定位</view>
          <view v-if="deviceInfo.location">{{deviceInfo.location}}</view>
        </view>
      </view>

    </view>
    <view class="card mt40">
      <view class="fb">
        <view class="bold f26">资产编码</view>
<!--        <view class="f26" style="color: #1474D0"  @click="imageShow=true;type=2">示例图</view>-->
        <view></view>
      </view>
      <view class="inp-bg mt30">
        <u-input v-model="assetCode" placeholder="资产编码" border="none">
          <template #suffix>
            <u-icon name="scan" size="28" @click="handleScanAssetCode()"></u-icon>
          </template>
        </u-input>
      </view>

    </view>
    <view class="bind" @click="bind()">绑定</view>
    <u-popup :show="tipShow" mode="center" @close="tipShow=false" :round="10" :safeAreaInsetBottom="false">
      <view class="tip">
        <view class="tip-title">重复绑定</view>
        <view class="tip-content">{{tip}}</view>
        <view class="fb mt40">
          <view class="cancel-btn" @click="tipShow=false">取消</view>
          <view class="confirm-btn ml20" @click="bind(true)">覆盖</view>
        </view>
      </view>

    </u-popup>
    <u-popup :show="imageShow" mode="center" @close="imageShow=false" :round="10" :safeAreaInsetBottom="false">
      <view class="tip">
        <view class="tip-title">扫码示例图</view>
        <image class="mt20" src="/static/imei.png"></image>
        <u-button class="mt40" type="primary" @click="imageShow=false">确定</u-button>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { ref ,onMounted} from 'vue'
import {userLogout} from "@/request/api/user";
import { onShow,onUnload } from '@dcloudio/uni-app'
import {deviceBind, deviceLock, devicePower, getDeviceData} from "@/request/api/control";

const imei = ref('')
const assetCode = ref('')
const show = ref(false)
const tipShow = ref(false)
const imageShow = ref(false)
const deviceInfo = ref({})
const tip = ref('')
const type = ref(1)

onShow(()=>{
  const token = uni.getStorageSync('token')
  if (!token) {
    uni.reLaunch({
      url: '/pages/login/Login'
    })
  }
})
const getDeviceInfo=(noTip=false)=>{
  getDeviceData(imei.value).then(res=>{
    if(res.success&&res.data){
      // if(!res.data.online){
      //   if(!noTip){
      //     uni.$showToast("设备离线，无法获取数据")
      //   }
      //
      //   deviceInfo.value={}
      // }else{
      //   deviceInfo.value=res.data
      // }
      deviceInfo.value=res.data


    }
  })
}
const handleScanImei = () => {
  uni.scanCode({
    scanType: ['barCode'],
    success: (res) => {
      const scanResult = res.result
      console.log('sre',res.result)

        imei.value = scanResult
        getDeviceInfo()
      uni.$showToast("扫描成功")
    },
    fail: (err) => {
      console.log('扫码失败：', err)
    }
  })
}
const handleScanAssetCode = () => {
  uni.scanCode({
    // scanType: ['qrCode'],
    scanType: ['barCode'],
    success: (res) => {
      const scanResult = res.result
      assetCode.value = scanResult
      uni.$showToast("扫描成功")
    },
    fail: (err) => {
      console.log('扫码失败：', err)
    }
  })
}
const bind=(confirmBind=null)=>{
    deviceBind(imei.value,assetCode.value,confirmBind).then(res=>{
      if(res.code=='000000'){
        uni.$showToast("绑定成功")
        tipShow.value=false
        imei.value=''
        assetCode.value=''
        deviceInfo.value={}
      }else if(res.code=='100001'){
        tipShow.value=true
        tip.value=res.data.tip
      }
    })
}
const changePower=(e)=>{
  devicePower(imei.value,e).then(res=>{
    if(res.success){
      uni.$showToast("操作成功")
      setTimeout(()=>{
        getDeviceInfo(true)
      },300)
    }
  })
}
const changeLock=(e)=>{
  deviceLock(imei.value,e).then(res=>{
    if(res.success){
      uni.$showToast("操作成功")
      setTimeout(()=>{
        getDeviceInfo(true)
      },300)
    }
  })
}
const handleConfirm = () => {
  uni.hideKeyboard({
    success() {
      setTimeout(() => {
        getDeviceInfo()
      }, 500)
    },
    fail() {
      getDeviceInfo()
    }
  })
}
const toBindRecord=()=>{
  show.value=false
  uni.navigateTo({
    url:"/pages/bind-record/BindRecord"
  })

}
const logout=async ()=>{
  show.value=false
  uni.removeStorageSync('token')
 await userLogout()
  uni.navigateTo({
    url:"/pages/login/Login"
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

<style lang="scss" scoped>
.index{
  padding: 105rpx 30rpx 0 30rpx;
  background-color: #F2F7FA;
  position: relative;
  height: 100vh;
  box-sizing: border-box;
  &-bar-title{
    position: relative;
    text-align: center;
    font-weight: bold;
  }
  &-bar-icon{
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
  }
  &-label{
    color: #8F8F8F;
    width: 130rpx !important;
    flex-shrink: 0;
  }
  &-success{
    color: #0DA370;
  }
  &-warning{
    color: #FF9523;
  }
}
.card{
  padding: 30rpx;
  background-color: white;
  border-radius: 10rpx;
}
.drop{
  width: 200rpx;
  position: absolute;
  bottom: 0;
  left: 0;
  transform: translateY(105%);
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: stretch;
  background-color: #333333;
  border-radius: 10rpx;
  color: white;
  padding: 20rpx;
  z-index: 1111111111111;
  font-size: 26rpx;

}
.bind{
  width: 90%;
  background-color: #1575D2;
  color: white;
  border-radius: 10rpx;
  padding: 20rpx 0;
  position: absolute;
  bottom: 100rpx;
  left: 5%;
  text-align: center;
}
.tip{
  width: 80vw;
  padding: 40rpx;
  box-sizing: border-box;
  &-title{
    font-size: 36rpx;
    font-weight: bold;
    text-align: center;
  }
  &-content{
    font-size: 28rpx;
    margin-top: 40rpx;
    color: #989898;
  }
  image{
    width: 100%;
  }
}
.cancel-btn{
  flex-grow: 1;
  box-sizing: border-box;
  padding: 20rpx 0;
  background-color: #E5ECF5;
  color: #1575D2;
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  border-radius: 10rpx;
}
.confirm-btn{
  flex-grow: 1;
  box-sizing: border-box;
  padding: 20rpx 0;
  background-color: #1575D2;
  color: white;
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  border-radius: 10rpx;
}
.control-btn{
  background-color: #1575D2;
  color: white;
  padding: 15rpx 20rpx;
  text-align: center;
  border-radius: 7rpx;
  font-size: 24rpx !important;
}

</style>
