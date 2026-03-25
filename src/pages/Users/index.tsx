import {
  createUser,
  deleteUser,
  getUsers,
  updateUser,
} from '@/services/nest/userService';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  ActionType,
  PageContainer,
  ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import {
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Tag,
  Tooltip,
  message,
} from 'antd';
import React, { useRef, useState } from 'react';
import styles from './index.less';

type ModalMode = 'create' | 'edit';

const UsersPage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [form] = Form.useForm<NestAPI.CreateUserDTO>();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [editingUser, setEditingUser] = useState<NestAPI.User | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const openCreate = () => {
    setModalMode('create');
    setEditingUser(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (user: NestAPI.User) => {
    setModalMode('edit');
    setEditingUser(user);
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      bio: user.bio,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    setSubmitting(true);
    try {
      if (modalMode === 'create') {
        await createUser(values);
        message.success('用户创建成功');
      } else {
        await updateUser(editingUser!.id, values);
        message.success('用户信息更新成功');
      }
      setModalOpen(false);
      actionRef.current?.reload();
    } catch {
      message.error(
        modalMode === 'create' ? '创建失败，请重试' : '更新失败，请重试',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteUser(id);
      message.success('用户已删除');
      actionRef.current?.reload();
    } catch {
      message.error('删除失败，请重试');
    }
  };

  const columns: ProColumns<NestAPI.User>[] = [
    {
      title: '#',
      dataIndex: 'id',
      width: 60,
      search: false,
      render: (id) => <Tag color="blue">#{id}</Tag>,
    },
    {
      title: '用户名',
      dataIndex: 'name',
      render: (_, record) => (
        <div className={styles.avatar}>
          <div className={styles.avatarIcon}>
            {record.name?.charAt(0).toUpperCase()}
          </div>
          <span style={{ fontWeight: 500 }}>{record.name}</span>
        </div>
      ),
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      copyable: true,
      render: (email) => (
        <a href={`mailto:${email}`} style={{ color: '#1677ff' }}>
          {email}
        </a>
      ),
    },
    {
      title: '密码',
      dataIndex: 'password',
      search: false,
      width: 100,
      render: () => <Tag color="default">••••••</Tag>,
    },
    {
      title: '个人简介',
      dataIndex: 'bio',
      search: false,
      ellipsis: true,
      render: (bio) =>
        bio ? (
          <Tooltip title={bio}>
            <span style={{ color: '#666' }}>{bio}</span>
          </Tooltip>
        ) : (
          <span style={{ color: '#ccc' }}>—</span>
        ),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 120,
      render: (_, record) => (
        <Space>
          <Tooltip title="编辑">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="确认删除该用户？"
            description="此操作不可撤销"
            okText="确认"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record.id)}
          >
            <Tooltip title="删除">
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer
      header={{
        title: '用户管理',
        subTitle: '连接 Nest.js 后端的用户 CRUD',
        avatar: { icon: <UserOutlined /> },
      }}
    >
      <ProTable<NestAPI.User>
        headerTitle="用户列表"
        actionRef={actionRef}
        rowKey="id"
        columns={columns}
        search={{ labelWidth: 80 }}
        request={async (params) => {
          const data = await getUsers({
            name: params.name,
            email: params.email,
          });
          return { data, success: true };
        }}
        toolBarRender={() => [
          <Button
            key="create"
            type="primary"
            icon={<PlusOutlined />}
            onClick={openCreate}
          >
            新建用户
          </Button>,
        ]}
        pagination={{ pageSize: 10, showSizeChanger: true }}
        cardBordered
      />

      <Modal
        title={modalMode === 'create' ? '新建用户' : '编辑用户'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText={modalMode === 'create' ? '创建' : '保存'}
        cancelText="取消"
        confirmLoading={submitting}
        destroyOnHidden
        width={480}
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 16 }}
          requiredMark="optional"
        >
          <Form.Item
            name="name"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" prefix={<UserOutlined />} />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input placeholder="请输入邮箱地址" />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
            rules={[
              { required: modalMode === 'create', message: '请输入密码' },
              { min: 6, message: '密码至少 6 位' },
            ]}
            extra={modalMode === 'edit' ? '留空则不修改密码' : undefined}
          >
            <Input.Password
              placeholder={
                modalMode === 'create'
                  ? '请输入密码（至少 6 位）'
                  : '留空则保持原密码不变'
              }
            />
          </Form.Item>

          <Form.Item name="bio" label="个人简介">
            <Input.TextArea
              rows={3}
              placeholder="选填，介绍一下这位用户"
              showCount
              maxLength={200}
            />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default UsersPage;
