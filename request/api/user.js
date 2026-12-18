import request from "@/request/api";

export const userLogin= (data) => {
    return request({
        url: '/api/auth/login',
        method: 'POST',
        data,
        type: 'application/json',
    })
}
export const userLogout= (data) => {
    return request({
        url: '/api/auth/logout',
        method: 'POST',
    })
}