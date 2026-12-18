<template>
 <view class="bind">
   <view class="page-toast" :style="{ display: toastVisible ? 'flex' : 'none' }">
     <view class="page-toast-content">{{ toastText }}</view>
   </view>
   <view class="fb">
     <view class="w30">
       <u-button
           @click="activeChange('asset')"
           :type="params.searchType==='asset'?'primary':''"
           :plain="params.searchType!='asset'"
           shape="circle"
           size="small">按资产编号</u-button>
     </view>
     <view class="w30">
       <u-button
           @click="activeChange('imei')"
           :type="params.searchType==='imei'?'primary':''"
           :plain="params.searchType!='imei'"
           shape="circle"
           size="small">按IMEI号</u-button>
     </view>
     <view class="w30">
       <u-button
           @click="activeChange('date')"
           :type="params.searchType==='date'?'primary':''"
           :plain="params.searchType!='date'"
           shape="circle"
           size="small">按日期</u-button>
     </view>
   </view>
   <view class="bind-inp" v-if="params.searchType==='asset'||params.searchType==='imei'">
     <u-input
         v-model="params.keyword"
         confirmType="search"
         @confirm="searchBlur"
         @blur="searchBlur"
         :placeholder="params.searchType==='asset'?'请输入资产编号':'请输入控制器IMEI号'"
         border="none">
       <template #prefix>
         <u-icon name="search" size="20"></u-icon>
       </template>
       <template #suffix>
         <u-icon name="scan" size="24" @click="handleScan"></u-icon>
       </template>
     </u-input>
   </view>

<!--   <view class="bind-date" v-if="params.searchType==='date'">-->
<!--     <view class="date-display" @click="showCalendar = true">-->
<!--       <u-icon name="calendar" size="20" color="#8F8F8F"></u-icon>-->
<!--       <text class="date-text">{{ dateRangeText || '请选择日期范围' }}</text>-->
<!--       <u-icon name="arrow-down" size="16" color="#8F8F8F"></u-icon>-->
<!--     </view>-->
<!--   </view>-->
   <view class="bind-date" v-if="params.searchType==='date'">
     <view class="date-display" @click="showStartPicker = true">
       <u-icon name="calendar" size="20" color="#8F8F8F"></u-icon>
       <text class="date-text">{{ params.startDate || '开始日期' }}</text>
     </view>
     <view class="date-divider">至</view>
     <view class="date-display" @click="showEndPicker = true">
       <u-icon name="calendar" size="20" color="#8F8F8F"></u-icon>
       <text class="date-text">{{ params.endDate || '结束日期' }}</text>
     </view>
     <u-button type="primary" size="small" @click="searchBlur">查询</u-button>
   </view>
   <view style="font-size: 26rpx;color: #666666;margin-top: 10rpx">共{{total}}条</view>
   <view class="record">
     <scroll-view
         scroll-y
         @scrolltolower="loadMore"
         :lower-threshold="50"
         :style="{ height: 'calc(100vh - 280rpx)' }"
         :show-scrollbar="false"
     >
     <view class="record-item" v-for="item in list" :key="item.id">
       <view class="fb">
         <view>资产编号:{{item.assetCode}}</view>
         <u-button type="primary" size="small" style="margin: 0" @click="unbind(item.id)">解绑</u-button>
       </view>
       <view>IMEI号:{{item.imei}}</view>
       <view>绑定时间:{{item.bindTime}}</view>
       <view>账号:{{item.bindPhone}}</view>
       <view>定位:{{item.location}}</view>
     </view>
       <view class="load-more" v-if="list.length > 0" style="padding: 30rpx 0">
         <view v-if="loading" class="loading-text">
           <u-loading-icon mode="circle" size="20"></u-loading-icon>
           <text style="margin-left: 10rpx;">加载中...</text>
         </view>
         <view v-else-if="noMore" class="loading-text">没有更多数据了</view>
         <!--          <view v-else class="loading-text">下拉加载更多</view>-->
       </view>
       <view style="padding-top: 200rpx" v-if="list.length === 0 && !loading">
         <u-empty text="暂无数据" mode="data"></u-empty>
       </view>
     </scroll-view>
   </view>
<!--   <u-calendar-->
<!--       :show="showCalendar"-->
<!--       mode="range"-->
<!--       minDate="2020-01-01"-->
<!--       maxDate="2030-01-01"-->
<!--       :rangeLimit="0"-->
<!--       @confirm="onDateConfirm"-->
<!--       monthSwitch-->
<!--       @close="showCalendar = false"-->
<!--   ></u-calendar>-->
   <u-datetime-picker
       :show="showStartPicker"
       mode="date"
       v-model="value1"
       @confirm="onStartConfirm"
       @cancel="showStartPicker = false"
   ></u-datetime-picker>

   <!-- 结束日期选择器 -->
   <u-datetime-picker
       :show="showEndPicker"
       mode="date"
       v-model="value2"
       @confirm="onEndConfirm"
       @cancel="showEndPicker = false"
   ></u-datetime-picker>
 </view>
</template>

<script setup>
import {ref,onMounted} from 'vue'
import BindRecordBo from "@/pages/bind-record/bo/BindRecordBo";
import {deviceBindPage, deviceUnbind} from "@/request/api/control";
import {onLoad,onUnload } from '@dcloudio/uni-app'

const active=ref(1)
const assetCode=ref('')
const imei=ref('')
const params=ref(new BindRecordBo())

const showCalendar = ref(false)
const startDate = ref('')
const endDate = ref('')
const dateRange = ref([])
const dateRangeText = ref('')
const value1 = ref(Date.now());
const value2 = ref(Date.now());
onLoad(()=>{
  searchBlur()
})
const activeChange=(e)=>{
  params.value=Object.assign(params.value,new BindRecordBo(),{searchType:e})
  searchBlur()
}
const onDateConfirm = (value) => {
  console.log('选中的日期范围：', value,value[0],value[value.length-1])
  if(value&&value.length>0){
    params.value.startDate=value[0]
    params.value.endDate=value[value.length-1]

    searchBlur()
  }else{
    params.value.startDate=null
    params.value.endDate=null

    searchBlur()
  }
  showCalendar.value = false

}
const loading=ref(false)
const noMore=ref(false)
const total=ref(0)
const list=ref([])
const searchBtn=()=>{
  uni.showLoading({mask:true})
  deviceBindPage(params.value).then(res=>{
    uni.hideLoading()
    if(res.success){
      list.value=res.data.records
      total.value=res.data.total
    }
  })
}
const searchBlur=()=>{
  params.value.page=1
  searchBtn()
}
const loadMore=()=>{
  if(loading.value||noMore.value) return;
  console.log('lod')
  if(total.value>(params.value.page*params.value.size)){
    loading.value=true
    params.value.page++;
    uni.showLoading({mask:true})
    deviceBindPage(params.value).then(res=>{
      uni.hideLoading()
      loading.value=false
      if(res.success){
        list.value=list.value.concat(res.data.records)
        total.value=res.data.total
      }
    })
  }else{
    noMore.value=true
  }

}
const handleScan = () => {
  uni.scanCode({
    scanType: ['barCode', 'qrCode'],
    success: (res) => {
      const scanResult = res.result
      params.value.keyword = scanResult
      uni.$showToast("扫描成功")
      searchBlur()
    },
    fail: (err) => {
      console.log('扫码失败：', err)
    }
  })
}
const showStartPicker = ref(false)
const showEndPicker = ref(false)
const onStartConfirm = (e) => {
  const timestamp = e.value || e
  if (!timestamp) {
    uni.$showToast("请选择开始日期")
    return
  }
  const date = new Date(timestamp)
  if (isNaN(date.getTime())) {
    uni.$showToast("日期格式无效，请重新选择")
    return
  }
  params.value.startDate = formatDate(date)
  showStartPicker.value = false
  // searchBlur()
}

// 结束日期确认
const onEndConfirm = (e) => {
  const timestamp = e.value || e
  if (!timestamp) {
    uni.$showToast("请选择结束日期")
    return
  }
  const date = new Date(timestamp)
  if (isNaN(date.getTime())) {
    uni.$showToast("日期格式无效，请重新选择")
    return
  }
  params.value.endDate = formatDate(date)
  showEndPicker.value = false
  // searchBlur()
}

// 格式化日期为 YYYY-MM-DD
const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
const unbind=(id)=>{

  uni.showModal({
    title:"提示",
    content:"解绑后将删除该条绑码数据,确定要解绑吗?",
    confirmText:"确定",
    cancelText:"取消",
    success:(res)=>{
      if(res.confirm){
        deviceUnbind(id).then(res=>{
          if(res.success){
            searchBlur()
            uni.$showToast("解绑成功")
          }
        })
      }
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
.bind{
  padding: 30rpx;
  background-color: #F2F7FA;
  height: 100vh;
  box-sizing: border-box;
  .w30{
    width: 30%;
  }
  &-inp{
    background-color: white;
    border-radius: 10rpx;
    padding: 12rpx 15rpx;
    margin-top: 30rpx;
  }
  &-date {
    background-color: white;
    border-radius: 10rpx;
    padding: 20rpx 30rpx;
    margin-top: 30rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10rpx;

    .date-display {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10rpx;
      padding: 10rpx 0;

      .date-text {
        font-size: 28rpx;
        color: #333;
        flex: 1;

        &:empty::before {
          content: attr(placeholder);
          color: #B0B0B0;
        }
      }
    }

    .date-divider {
      color: #999;
      font-size: 24rpx;
    }
  }
}
.record{
  &-item{
    margin-top: 20rpx;
    background-color: white;
    border-radius: 10rpx;
    padding: 30rpx;
    box-sizing: border-box;
    font-size: 26rpx;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
    & > view:not(:first-child){
     margin-top: 20rpx;
    }
  }
}
.loading-text{
  color: #949494;
  text-align: center;
}
</style>