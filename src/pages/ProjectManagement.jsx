import React, { useState } from 'react';
import { Card, Button, Tabs, Table, Modal, Input, Form, message, Popconfirm, Space } from 'antd';
import { PlusOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';

const ProjectManagement = ({ onEnterContract }) => {
  const [activeTab, setActiveTab] = useState('ongoing');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  const [ongoingProjects, setOngoingProjects] = useState([
    {
      id: 1,
      name: '项目A',
      manager: '张三',
      createDate: '2024-01-15',
      status: 'ongoing',
    },
    {
      id: 2,
      name: '项目B',
      manager: '李四',
      createDate: '2024-02-20',
      status: 'ongoing',
    },
  ]);

  const [completedProjects, setCompletedProjects] = useState([
    {
      id: 3,
      name: '项目C',
      manager: '王五',
      createDate: '2023-12-10',
      status: 'completed',
    },
  ]);

  const handleAdd = () => {
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleViewDetail = (record) => {
    if (onEnterContract) {
      onEnterContract(record);
    }
  };

  const handleDelete = (record) => {
    if (record.status === 'ongoing') {
      setOngoingProjects(ongoingProjects.filter(p => p.id !== record.id));
    } else {
      setCompletedProjects(completedProjects.filter(p => p.id !== record.id));
    }
    message.success('删除成功');
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      // 新建
      const newProject = {
        id: Math.max(...ongoingProjects.map(p => p.id), ...completedProjects.map(p => p.id), 0) + 1,
        name: values.name,
        manager: values.manager,
        createDate: new Date().toISOString().split('T')[0],
        status: 'ongoing',
      };
      setOngoingProjects([...ongoingProjects, newProject]);
      message.success('新建成功');
      setIsModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const columns = [
    {
      title: '序号',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '项目名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '创建日期',
      dataIndex: 'createDate',
      key: 'createDate',
    },
    {
      title: '项目负责人',
      dataIndex: 'manager',
      key: 'manager',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            查看详情
          </Button>
          <Popconfirm
            title="确定要删除这个项目吗？"
            onConfirm={() => handleDelete(record)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'ongoing',
      label: '进行中',
      children: (
        <Table
          columns={columns}
          dataSource={ongoingProjects}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      ),
    },
    {
      key: 'completed',
      label: '已完成',
      children: (
        <Table
          columns={columns}
          dataSource={completedProjects}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        {/* 顶部通栏 */}
        <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>项目管理</h2>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            新建
          </Button>
        </div>

        {/* 分页tab */}
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
        />
      </Card>

      {/* 新建项目弹窗 */}
      <Modal
        title="新建项目"
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText="确认"
        cancelText="取消"
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            label="项目名称"
            name="name"
            rules={[{ required: true, message: '请输入项目名称' }]}
          >
            <Input placeholder="请输入项目名称" />
          </Form.Item>
          <Form.Item
            label="负责人"
            name="manager"
            rules={[{ required: true, message: '请输入负责人' }]}
          >
            <Input placeholder="请输入负责人" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProjectManagement;
