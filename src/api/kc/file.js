import request, {upload,downloadTypeNativeResponse} from '@/utils/request'
// 查询【请填写功能名称】列表
export function uploadTestPicture(data) {
    return request({
        url: '/kc/upload/testPictures',
        method: 'post',
        data: data
    })
}
//上传数据集视频 抽帧成为图片
export function uploadDatasetVideo(data,callback) {
    return upload('/kc/upload/videos', data,callback)
}
//上传图片
export function uploadDatasetPicture(data,callback) {
    return upload('/kc/upload/pictures', data,callback)
}
//上传压缩包
export function uploadDatasetZip(data,callback) {
    return upload('/kc/upload/zip', data,callback)
}
//导出数据集压缩包
export function exportDatasetZip (params) {
     return downloadTypeNativeResponse('/kc/download/export', params)
}
//导入数据集压缩包
export function importDatasetZip(data,callback){
    return upload('/kc/upload/dzip',data,callback)
}
//验证导入数据集格式
export function validateInDs(data) {
    return request({
        url: '/kc/upload/validate/in/ds',
        method: 'post',
        data: data,
    })
}
export function validateOutDs(params) {
    return request({
        url: '/kc/upload/validate/out/ds',
        method: 'get',
        params: params,
    })
}
export function ruleRenamePicture(data) {
    return request({
        url: '/kc/update/picture/rule',
        method: 'post',
        data: data,
    })
}
export function renamePicture(data) {
    return request({
        url: '/kc/update/picture/one',
        method: 'post',
        data: data,
    })
}
export function emptyDatasetPicture(data) {
    return request({
        url: '/kc/delete/pictures',
        method: 'post',
        data: data
    })
}
