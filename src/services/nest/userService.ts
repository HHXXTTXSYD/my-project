import { request } from '@umijs/max';

const BASE = '/nest/users';

/** 获取用户列表，支持按姓名/邮箱搜索 */
export function getUsers(params?: { name?: string; email?: string }) {
  return request<NestAPI.User[]>(BASE, { method: 'GET', params });
}

/** 创建用户 */
export function createUser(data: NestAPI.CreateUserDTO) {
  return request<NestAPI.User>(BASE, {
    method: 'POST',
    data,
  });
}

/** 更新用户 */
export function updateUser(id: number, data: NestAPI.UpdateUserDTO) {
  return request<NestAPI.User>(`${BASE}/${id}`, {
    method: 'PATCH',
    data,
  });
}

/** 删除用户 */
export function deleteUser(id: number) {
  return request<void>(`${BASE}/${id}`, { method: 'DELETE' });
}
