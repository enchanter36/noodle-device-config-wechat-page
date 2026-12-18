import request from "../api";


export const getDeviceData= (imei) => {
    return request({
        url: '/api/device/data',
        method: 'GET',
        params:{imei}
    })
}

export const devicePower= (imei,power) => {
    return request({
        url: '/api/device/power',
        method: 'POST',
        type: 'application/json',
        data:{imei,power}
    })
}

export const deviceLock= (imei,lockType) => {
    return request({
        url: '/api/device/lock',
        method: 'POST',
        type: 'application/json',
        data:{imei,lockType}
    })
}

export const deviceBind= (imei,assetCode,overwrite=null) => {
    return request({
        url: '/api/binding/bind',
        method: 'POST',
        type: 'application/json',
        data:{imei,assetCode,overwrite}
    })
}

export const deviceBindPage= (params) => {
    return request({
        url: '/api/binding/page',
        method: 'GET',
        params
    })
}

export const deviceUnbind= (id) => {
    return request({
        url: '/api/binding/unbind',
        method: 'POST',
        params:{id}
    })
}

