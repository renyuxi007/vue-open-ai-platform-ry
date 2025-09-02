import request from '@/utils/request'

// 查询我的项目列表
export function listProject(query) {
  return request({
    url: '/kc/project/list',
    method: 'get',
    params: query
  })
}

// 查询我的项目详细
export function getProject(id) {
  return request({
    url: '/kc/project/' + id,
    method: 'get'
  })
}

// 新增我的项目
export function addProject(data) {
  return request({
    url: '/kc/project',
    method: 'post',
    data: data
  })
}

// 修改我的项目
export function updateProject(data) {
  return request({
    url: '/kc/project',
    method: 'put',
    data: data
  })
}

// 删除我的项目
export function delProject(id) {
  return request({
    url: '/kc/project/' + id,
    method: 'delete'
  })
}

