import { login, register } from '@/services/nest/authService';
import { tokenStorage } from '@/utils/token';
import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { history, useModel } from '@umijs/max';
import { Button, Form, Input, message } from 'antd';
import React, { useState } from 'react';
import styles from './index.less';

type TabKey = 'login' | 'register';

const LoginPage: React.FC = () => {
  const [tab, setTab] = useState<TabKey>('login');
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const { setInitialState } = useModel('@@initialState');

  const handleLogin = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      const result = await login(values);
      tokenStorage.set(result.accessToken);
      localStorage.setItem('nest_current_user', JSON.stringify(result.user));
      await setInitialState((s: any) => ({ ...s, currentUser: result.user }));
      message.success(`欢迎回来，${result.user.name}`);
      history.push('/home');
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401) {
        message.error('邮箱或密码错误');
      } else {
        message.error('登录失败，请重试');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values: {
    name: string;
    email: string;
    password: string;
    bio?: string;
  }) => {
    setLoading(true);
    try {
      const result = await register(values);
      tokenStorage.set(result.accessToken);
      localStorage.setItem('nest_current_user', JSON.stringify(result.user));
      await setInitialState((s: any) => ({ ...s, currentUser: result.user }));
      message.success(`注册成功，欢迎 ${result.user.name}`);
      history.push('/home');
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 409) {
        message.error('该邮箱已被注册');
      } else {
        message.error('注册失败，请重试');
      }
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (key: TabKey) => {
    setTab(key);
    form.resetFields();
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <UserOutlined />
          </div>
          <h1>用户管理系统</h1>
          <p>基于 Nest.js + Umi Max</p>
        </div>

        <div className={styles.tabs}>
          <div
            className={`${styles.tab} ${tab === 'login' ? styles.active : ''}`}
            onClick={() => switchTab('login')}
          >
            登录
          </div>
          <div
            className={`${styles.tab} ${
              tab === 'register' ? styles.active : ''
            }`}
            onClick={() => switchTab('register')}
          >
            注册
          </div>
        </div>

        {tab === 'login' ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleLogin}
            requiredMark={false}
          >
            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '邮箱格式不正确' },
              ]}
            >
              <Input
                size="large"
                placeholder="邮箱"
                prefix={<MailOutlined style={{ color: '#ccc' }} />}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                size="large"
                placeholder="密码"
                prefix={<LockOutlined style={{ color: '#ccc' }} />}
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className={styles.submitBtn}
            >
              登录
            </Button>
          </Form>
        ) : (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleRegister}
            requiredMark={false}
          >
            <Form.Item
              name="name"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input
                size="large"
                placeholder="用户名"
                prefix={<UserOutlined style={{ color: '#ccc' }} />}
              />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '邮箱格式不正确' },
              ]}
            >
              <Input
                size="large"
                placeholder="邮箱"
                prefix={<MailOutlined style={{ color: '#ccc' }} />}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少 6 位' },
              ]}
            >
              <Input.Password
                size="large"
                placeholder="密码（至少 6 位）"
                prefix={<LockOutlined style={{ color: '#ccc' }} />}
              />
            </Form.Item>

            <Form.Item name="bio">
              <Input
                size="large"
                placeholder="个人简介（选填）"
                prefix={<UserOutlined style={{ color: '#ccc' }} />}
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className={styles.submitBtn}
            >
              注册
            </Button>
          </Form>
        )}

        <div className={styles.footer}>
          © {new Date().getFullYear()} My CRUD · Powered by Nest.js
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
