import React, { useState } from 'react';
import { Table, Button, Modal, Input, Select, message, Popconfirm, Space, Divider } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const CompensationCategory = () => {
  // 赔偿大类
  const [majorCategories, setMajorCategories] = useState([
    { id: 1, name: '损坏赔偿' },
    { id: 2, name: '丢失' },
  ]);

  // 赔偿类别
  const [compensationTypes, setCompensationTypes] = useState([
    { id: 1, majorCategoryId: 1, name: '铆钉损坏' },
    { id: 2, majorCategoryId: 1, name: '螺丝损坏' },
    { id: 3, majorCategoryId: 2, name: '损坏赔偿' },
  ]);

  const [isMajorModalVisible, setIsMajorModalVisible] = useState(false);
  const [isTypeModalVisible, setIsTypeModalVisible] = useState(false);
  const [editingMajorCategory, setEditingMajorCategory] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [majorCategoryName, setMajorCategoryName] = useState('');
  const [typeFormData, setTypeFormData] = useState({
    majorCategoryId: null,
    name: '',
  });

  const majorColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '赔偿大类',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditMajorCategory(record)}
          >
            修改
          </Button>
          <Popconfirm
            title="确定要删除这个大类吗？"
            onConfirm={() => handleDeleteMajorCategory(record.id)}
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

  const typeColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '赔偿大类',
      dataIndex: 'majorCategoryName',
      key: 'majorCategoryName',
      render: (_, record) => {
        const majorCategory = majorCategories.find(c => c.id === record.majorCategoryId);
        return majorCategory?.name || '-';
      },
    },
    {
      title: '赔偿类别',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditType(record)}
          >
            修改
          </Button>
          <Popconfirm
            title="确定要删除这个赔偿项吗？"
            onConfirm={() => handleDeleteType(record.id)}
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

  // 赔偿大类相关操作
  const handleAddMajorCategory = () => {
    setEditingMajorCategory(null);
    setMajorCategoryName('');
    setIsMajorModalVisible(true);
  };

  const handleEditMajorCategory = (record) => {
    setEditingMajorCategory(record);
    setMajorCategoryName(record.name);
    setIsMajorModalVisible(true);
  };

  const handleDeleteMajorCategory = (id) => {
    setMajorCategories(majorCategories.filter(cat => cat.id !== id));
    setCompensationTypes(compensationTypes.filter(type => type.majorCategoryId !== id));
    message.success('删除成功');
  };


  const handleMajorModalOk = () => {
    if (!majorCategoryName.trim()) {
      message.error('请输入大类名称');
      return;
    }

    if (editingMajorCategory) {
      setMajorCategories(majorCategories.map(cat =>
        cat.id === editingMajorCategory.id ? { ...cat, name: majorCategoryName } : cat
      ));
      message.success('修改成功');
    } else {
      const newId = Math.max(...majorCategories.map(c => c.id), 0) + 1;
      setMajorCategories([...majorCategories, { id: newId, name: majorCategoryName }]);
      message.success('新增成功');
    }

    setIsMajorModalVisible(false);
    setMajorCategoryName('');
    setEditingMajorCategory(null);
  };

  // 赔偿类别相关操作
  const handleAddType = () => {
    setEditingType(null);
    setTypeFormData({
      majorCategoryId: null,
      name: '',
    });
    setIsTypeModalVisible(true);
  };

  const handleEditType = (record) => {
    setEditingType(record);
    setTypeFormData(record);
    setIsTypeModalVisible(true);
  };

  const handleDeleteType = (id) => {
    setCompensationTypes(compensationTypes.filter(type => type.id !== id));
    message.success('删除成功');
  };

  const handleTypeModalOk = () => {
    if (!typeFormData.name || !typeFormData.majorCategoryId) {
      message.error('请填写赔偿类别并选择赔偿大类');
      return;
    }

    if (editingType) {
      setCompensationTypes(compensationTypes.map(type =>
        type.id === editingType.id ? { ...typeFormData, id: editingType.id } : type
      ));
      message.success('修改成功');
    } else {
      const newId = Math.max(...compensationTypes.map(t => t.id), 0) + 1;
      setCompensationTypes([...compensationTypes, { ...typeFormData, id: newId }]);
      message.success('新增成功');
    }

    setIsTypeModalVisible(false);
  };

  // 显示所有赔偿类别
  const filteredTypes = compensationTypes.map(type => ({
    ...type,
    majorCategoryName: majorCategories.find(c => c.id === type.majorCategoryId)?.name || '-',
  }));

  return (
    <div>
      <h2 style={{ marginBottom: '24px' }}>赔偿类别</h2>

      {/* 赔偿大类维护 */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>赔偿大类</h3>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddMajorCategory}
          >
            新增大类
          </Button>
        </div>
        <Table
          columns={majorColumns}
          dataSource={majorCategories}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </div>

      <Divider />

      {/* 赔偿类别维护 */}
      <div>
        <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>赔偿类别</h3>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddType}
          >
            新增赔偿类别
          </Button>
        </div>
        <Table
          columns={typeColumns}
          dataSource={filteredTypes}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </div>

      {/* 赔偿大类模态框 */}
      <Modal
        title={editingMajorCategory ? '修改大类' : '新增大类'}
        open={isMajorModalVisible}
        onOk={handleMajorModalOk}
        onCancel={() => {
          setIsMajorModalVisible(false);
          setMajorCategoryName('');
          setEditingMajorCategory(null);
        }}
        okText="确定"
        cancelText="取消"
      >
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px' }}>大类名称：</label>
          <Input
            value={majorCategoryName}
            onChange={(e) => setMajorCategoryName(e.target.value)}
            placeholder="请输入大类名称"
            onPressEnter={handleMajorModalOk}
          />
        </div>
      </Modal>

      {/* 赔偿类别模态框 */}
      <Modal
        title={editingType ? '修改赔偿类别' : '新增赔偿类别'}
        open={isTypeModalVisible}
        onOk={handleTypeModalOk}
        onCancel={() => {
          setIsTypeModalVisible(false);
          setTypeFormData({ majorCategoryId: null, name: '' });
          setEditingType(null);
        }}
        okText="确定"
        cancelText="取消"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>赔偿大类 <span style={{ color: 'red' }}>*</span>：</label>
            <Select
              style={{ width: '100%' }}
              value={typeFormData.majorCategoryId}
              onChange={(value) => setTypeFormData({ ...typeFormData, majorCategoryId: value })}
              placeholder="请选择赔偿大类"
            >
              {majorCategories.map(cat => (
                <Select.Option key={cat.id} value={cat.id}>{cat.name}</Select.Option>
              ))}
            </Select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>赔偿类别 <span style={{ color: 'red' }}>*</span>：</label>
            <Input
              value={typeFormData.name}
              onChange={(e) => setTypeFormData({ ...typeFormData, name: e.target.value })}
              placeholder="请输入赔偿类别"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CompensationCategory;

