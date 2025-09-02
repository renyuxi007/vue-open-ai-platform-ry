import request from '@/utils/request'
// 查询【请填写功能名称】列表
export function listDataset(query) {
  return request({
    url: '/kc/dataset/list',
    method: 'get',
    params: query
  })
}
// 查询 所有的数据集 列表
export function listAllDataset(query) {
  return request({
    url: '/kc/dataset/list/all',
    method: 'get',
    params: query
  })
}

// 查询【请填写功能名称】详细
export function getDataset(id) {
  return request({
    url: '/kc/dataset/' + id,
    method: 'get'
  })
}

// 新增【请填写功能名称】
export function addDataset(data) {
  return request({
    url: '/kc/dataset/add',
    method: 'post',
    data: data
  })
}

// 修改【请填写功能名称】
export function updateDataset(data) {
  return request({
    url: '/kc/dataset/edit',
    method: 'put',
    data: data
  })
}

// 删除【请填写功能名称】
export function delDataset(id) {
  return request({
    url: '/kc/dataset/del/' + id,
    method: 'delete'
  })
}

export function getDatasetClasses(query) {
  return request({
    url: '/kc/dataset/picture/classes',
    method: 'get',
    params: query
  })
}

export function satisfyNeed(data) {
  return request({
    url: '/kc/dataset/satisfy',
    method: 'post',
    data: data,
  })
}
// 报存标签历史记录到redis，从Redis中获取标签历史记录
export function saveTagToRedis(data) {
  return request({
    url: '/kc/dataset/history/save',
    method: 'post',
    data: data
  })
}
export function getTagsFromRedis(params) {
  return request({
    url: '/kc/dataset/history/get',
    method: 'get',
    params: params
  })
}

