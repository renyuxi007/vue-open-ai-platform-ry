import request from '@/utils/request'

// 查询【请填写功能名称】列表
export function doPreview(params) {
    return request({
        url: '/kc/test/picture/preview',
        method: 'get',
        params: params
    })
}
export function doPreviewVideo(params) {
    return request({
        url: '/kc/test/picture/preview/video',
        method: 'get',
        params: params
    })
}
