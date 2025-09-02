import request from '@/utils/request'

// 查询【请填写功能名称】列表
export function listDsPicture(query) {
  return request({
    url: '/kc/dataset/picture/list',
    method: 'get',
    params: query
  })
}

// 查询【请填写功能名称】详细
export function getDsPicture(id) {
  return request({
    url: '/kc/dataset/picture/' + id,
    method: 'get'
  })
}

// 新增【请填写功能名称】
export function addDsPicture(data) {
  return request({
    url: '/kc/dataset/picture',
    method: 'post',
    data: data
  })
}

// 修改【请填写功能名称】
// export function updateDsPicture(data) {
//   return request({
//     url: '/kc/dataset/picture',
//     method: 'put',
//     data: data
//   })
// }

// 删除【请填写功能名称】
export function delDsPicture(id) {
  return request({
    url: '/kc/dataset/picture/' + id,
    method: 'delete'
  })
}
// 修改【请填写功能名称】
export function updateDatasetPicture(data) {
  return request({
    url: '/kc/dataset/picture/edit',
    method: 'put',
    data: data
  })
}
export function getDatasetPictureList(params) {
  return request({
    url: '/kc/dataset/picture/pictures',
    method: 'get',
    params: params
  })
}
export function deleteDatasetPictureById(id){
  return request({
    url: '/kc/dataset/picture/' + id,
    method: 'delete'
  })
}
