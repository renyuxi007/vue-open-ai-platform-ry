import request from '@/utils/request'

// 查询训练列表
export function listTrain(query) {
  return request({
    url: '/kc/train/list',
    method: 'get',
    params: query
  })
}

// 查询训练详细
export function getTrain(id) {
  return request({
    url: '/kc/train/' + id,
    method: 'get'
  })
}

// 新增训练
export function addTrain(data) {
  return request({
    url: '/kc/train/add',
    method: 'post',
    data: data
  })
}

// 修改训练
export function updateTrain(data) {
  return request({
    url: '/kc/train/edit',
    method: 'put',
    data: data
  })
}

// 删除训练
export function delTrain(id) {
  return request({
    url: '/kc/train/' + id,
    method: 'delete'
  })
}

//开始训练
export function startTrain(params) {
  return request({
    url: '/kc/train/start',
    method: 'get',
    params: params
  })
}
//开始训练
export function stopTraining(params) {
  return request({
    url: '/kc/train/stop',
    method: 'get',
    params: params
  })
}

//验证任务名称是否重复
export function validateTaskName(params) {
  return request({
    url: '/kc/train/validate',
    method: 'get',
    params: params
  })
}
