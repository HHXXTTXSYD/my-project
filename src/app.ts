import type { RequestConfig } from '@umijs/max';
import { history } from '@umijs/max';
import { message } from 'antd';
import { tokenStorage } from './utils/token';

// ─── 全局初始化状态 ───────────────────────────────────────────────────────────

export async function getInitialState(): Promise<{
  currentUser?: { id: number; name: string; email: string; bio?: string };
}> {
  // token 存在时将用户信息从 localStorage 恢复（由登录时写入）
  const raw = localStorage.getItem('nest_current_user');
  if (tokenStorage.get() && raw) {
    try {
      return { currentUser: JSON.parse(raw) };
    } catch {
      // 数据损坏则忽略
    }
  }
  return {};
}

// ─── ProLayout 配置 ───────────────────────────────────────────────────────────

export const layout = () => {
  return {
    logo: 'https://img.alicdn.com/tfs/TB1YHEpwUT1gK0jSZFhXXaAtVXa-28-27.svg',
    menu: { locale: false },
    // 右上角退出登录
    logout: () => {
      tokenStorage.remove();
      localStorage.removeItem('nest_current_user');
      history.push('/login');
    },
  };
};

// ─── 请求拦截器 ───────────────────────────────────────────────────────────────

export const request: RequestConfig = {
  // 请求拦截：自动注入 Authorization header
  requestInterceptors: [
    (config: Record<string, any>) => {
      const token = tokenStorage.get();
      if (token) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        };
      }
      return config;
    },
  ],

  // 响应拦截：统一处理错误
  responseInterceptors: [
    [
      (response) => response,
      (error: any) => {
        const status = error?.response?.status;
        const msg = error?.response?.data?.message;

        if (status === 401) {
          tokenStorage.remove();
          localStorage.removeItem('nest_current_user');
          history.push('/login');
          message.error('登录已过期，请重新登录');
          return Promise.reject(error);
        }

        if (status === 403) {
          message.error('无权限访问该资源');
          return Promise.reject(error);
        }

        if (status === 409) {
          // ConflictException：邮箱已注册等业务冲突，由页面自行处理
          return Promise.reject(error);
        }

        if (status >= 500) {
          message.error('服务器异常，请稍后重试');
          return Promise.reject(error);
        }

        if (msg) {
          message.error(msg);
        }

        return Promise.reject(error);
      },
    ],
  ],
};
