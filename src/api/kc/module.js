import request from '@/utils/request'

// 查询【请填写功能名称】列表
export function listModule(query) {
  return request({
    url: '/kc/module/list',
    method: 'get',
    params: query
  })
}

// 查询【请填写功能名称】详细
export function getModule(id) {
  return request({
    url: '/kc/module/' + id,
    method: 'get'
  })
}

// 新增【请填写功能名称】
export function addModule(data) {
  return request({
    url: '/kc/module',
    method: 'post',
    data: data
  })
}

// 修改【请填写功能名称】
export function updateModule(data) {
  return request({
    url: '/kc/module',
    method: 'put',
    data: data
  })
}

// 删除【请填写功能名称】
export function delModule(id) {
  return request({
    url: '/kc/module/' + id,
    method: 'delete'
  })
}
