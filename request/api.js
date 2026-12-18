import {
	devBaseUrl as baseUrl
} from './baseUrl.js'

import qs from 'qs'

const header = {}
const noninductive = ['create-with-template', 'payment-state']
let loadingCount = 0
let loadingTimer = null

function showLoading(title) {
	if (loadingTimer) {
		clearTimeout(loadingTimer)
		loadingTimer = null
	}
	if (loadingCount > 0) {
		return
	}
	loadingTimer = setTimeout(() => {
		uni.showLoading({
			title: title || '加载中...',
			mask: true
		})
		loadingTimer = null
	}, 150)
}

function hideLoading() {
	if (loadingTimer) {
		clearTimeout(loadingTimer)
		loadingTimer = null
	}
	loadingTimer = setTimeout(() => {
		if (loadingCount <= 0) {
			uni.hideLoading()
		}
		loadingTimer = null
	}, 200)
}

// ========== ✅ 统一的 Toast 调用 ==========
function showToast(msg) {
	const title = typeof msg === 'string' ? msg : (msg?.message || '请求失败')
	console.log(uni.$showToast,11)
	// 优先使用页面级自定义 Toast
	if (typeof uni !== 'undefined' && uni.$showToast && typeof uni.$showToast === 'function') {
		uni.$showToast(title)
		return
	}

	// 降级到原生 Toast
	if (typeof uni !== 'undefined' && uni.showToast) {
		uni.showToast({
			title: title,
			icon: 'none',
			duration: 2000
		})
	}
}

export default function request(options) {
	const shouldShowLoading = options.showLoading !== false
	if (shouldShowLoading) {
		loadingCount++
		showLoading(options.loadingText)
	}
	if (uni.getStorageSync('token')) {
		header['Authorization'] = 'Bearer ' + uni.getStorageSync('token')
		console.log('token', uni.getStorageSync('token'))
	} else {
		delete header['Authorization']
	}
	let queryParams = null
	if (options.params) {
		queryParams = qs.stringify(options.params, {
			skipNulls: true,
			skipUndefined: true
		})
	}
	header['Content-Type'] = options.type || 'application/x-www-form-urlencoded'
	return new Promise((resolve, reject) => {
		let fullUrl = baseUrl + options.url
		if (queryParams) {
			fullUrl += (options.url.includes('?') ? '&' : '?') + queryParams
		}
		uni.request({
			url: fullUrl,
			method: options.method,
			data: options.data,
			header,
			success: (res) => {
				if (shouldShowLoading) {
					loadingCount--
					if (loadingCount < 0) loadingCount = 0
					hideLoading()
				}
				if (res.statusCode == 401 || res.data.code == 401) {
					uni.removeStorage('token')
					uni.reLaunch({
						url: '/pages/login/Login'
					})
					reject()
					return
				}
				if (noninductive.every(i => options.url.indexOf(i) == -1)) {
					if (res.statusCode !== 200 || (res.data.code != '000000' && res.data.code != '100001')) {
						setTimeout(() => {
							// ✅ 使用统一的 Toast 调用
							showToast(res.data?.message || '请求失败')
						}, 100)
					}
				}
				resolve(res.data)
			},
			fail: (err) => {
				if (shouldShowLoading) {
					loadingCount--
					if (loadingCount < 0) loadingCount = 0
					hideLoading()
				}
				// ✅ 使用统一的 Toast 调用
				showToast('请求失败，请重试')
				resolve(err)
			}
		})
	})
}