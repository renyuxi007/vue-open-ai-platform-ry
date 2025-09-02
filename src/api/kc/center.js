import request, {upload} from '@/utils/request'

// 查询【请填写功能名称】列表
export function listCenter(query) {
  return request({
    url: '/kc/center/list',
    method: 'get',
    params: query
  })
}
export function getResourceList(query) {
  return request({
    url: '/kc/center/list/page',
    method: 'get',
    params: query
  })
}
// 查询【请填写功能名称】详细
export function getCenter(id) {
  return request({
    url: '/kc/center/' + id,
    method: 'get'
  })
}

// 新增【请填写功能名称】
export function addCenter(data) {
  return request({
    url: '/kc/center/add',
    method: 'post',
    data: data
  })
}

// 修改【请填写功能名称】
export function updateCenter(data) {
  return request({
    url: '/kc/center/edit',
    method: 'put',
    data: data
  })
}

// 删除【请填写功能名称】
export function delCenter(id) {
  return request({
    url: '/kc/center/' + id,
    method: 'delete'
  })
}
export function uploadResource(data,callback) {
  return upload('/kc/center/upload', data,callback)
}
export function deleteResource(data) {
  return request({
    url: '/kc/center/delete',
    method: 'post',
    data: data
  })
}


