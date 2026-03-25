import { defineConfig } from '@umijs/max';

export default defineConfig({
  antd: {},
  access: {},
  model: {},
  initialState: {},
  request: {},
  layout: {
    title: '@umijs/max',
  },
  proxy: {
    '/nest': {
      target: 'http://localhost:3000',
      changeOrigin: true,
      pathRewrite: { '^/nest': '' },
    },
  },
  routes: [
    {
      path: '/login',
      component: './Login',
      layout: false, // 不使用 ProLayout，全屏展示
    },
    {
      path: '/',
      redirect: '/home',
    },
    {
      name: '首页',
      path: '/home',
      component: './Home',
    },
    {
      name: '权限演示',
      path: '/access',
      component: './Access',
    },
    {
      name: 'CRUD 示例',
      path: '/table',
      component: './Table',
    },
    {
      name: '用户管理',
      path: '/users',
      component: './Users',
    },
  ],
  npmClient: 'pnpm',
});
