import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Input, Select, InputNumber, message, Popconfirm, Space, Upload } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { getCompensationDetails, updateCompensationDetails } from '../store/baseData';

const CompensationDetails = () => {
  const [details, setDetails] = useState([]);

  // 从全局数据存储加载数据
  useEffect(() => {
    const data = getCompensationDetails();
    setDetails(data);
  }, []);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingDetail, setEditingDetail] = useState(null);
  const [formData, setFormData] = useState({
    materialCategory: '',
    majorCategory: '',
    compensationType: '',
    price: null,
    unit: '',
  });

  const materialCategories = ['钢管', '扣件', '套管', '脚手架', '横杆', '立杆', '斜杆', '底座', '顶托', '模板', '木方', '支撑', '连接件', '紧固件', '防护网', '安全帽', '安全带', '警示牌', '围挡', '其他', '盘口横杆'];
  const majorCategories = ['损坏赔偿', '丢失'];
  const compensationTypes = ['铆钉损坏', '螺丝损坏', '损坏赔偿'];
  const units = ['元/个', '元/根', '元/吨', '元/处', '元/公斤', '元/件', '元/块', '元/立方', '元/米', '元/片', '元/平米'];

  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '材料类别',
      dataIndex: 'materialCategory',
      key: 'materialCategory',
      width: 120,
    },
    {
      title: '赔偿大类',
      dataIndex: 'majorCategory',
      key: 'majorCategory',
      width: 120,
    },
    {
      title: '赔偿类型',
      dataIndex: 'compensationType',
      key: 'compensationType',
      width: 120,
    },
    {
      title: '赔偿单价',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      render: (price) => price ? `¥${price}` : '-',
    },
    {
      title: '计量单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 120,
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
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这条明细吗？"
            onConfirm={() => handleDelete(record.id)}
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

  const handleAdd = () => {
    setEditingDetail(null);
    setFormData({
      materialCategory: '',
      majorCategory: '',
      compensationType: '',
      price: null,
      unit: '',
    });
    setIsModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingDetail(record);
    setFormData(record);
    setIsModalVisible(true);
  };

  const handleDelete = (id) => {
    const newDetails = details.filter(detail => detail.id !== id);
    setDetails(newDetails);
    updateCompensationDetails(newDetails);
    message.success('删除成功');
  };

  const handleModalOk = () => {
    if (!formData.materialCategory || !formData.majorCategory || !formData.compensationType || !formData.price || !formData.unit) {
      message.error('请填写所有必填字段');
      return;
    }

    let newDetails;
    if (editingDetail) {
      newDetails = details.map(detail =>
        detail.id === editingDetail.id ? { ...formData, id: editingDetail.id } : detail
      );
      setDetails(newDetails);
      message.success('修改成功');
    } else {
      const newId = Math.max(...details.map(d => d.id), 0) + 1;
      newDetails = [...details, { ...formData, id: newId }];
      setDetails(newDetails);
      message.success('新增成功');
    }

    // 更新全局数据存储
    updateCompensationDetails(newDetails);
    setIsModalVisible(false);
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
  };

  const handleImport = (file) => {
    message.info('Excel导入功能待实现');
    return false;
  };

  return (
    <div>
      <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>赔偿明细</h2>
        <Space>
          <Upload
            accept=".xlsx,.xls"
            beforeUpload={handleImport}
            showUploadList={false}
          >
            <Button icon={<UploadOutlined />}>批量导入</Button>
          </Upload>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            新增明细
          </Button>
        </Space>
      </div>
      <Table
        columns={columns}
        dataSource={details}
        rowKey="id"
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />
      <Modal
        title={editingDetail ? '编辑明细' : '新增明细'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText="确定"
        cancelText="取消"
        width={600}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>材料类别 <span style={{ color: 'red' }}>*</span>：</label>
            <Select
              style={{ width: '100%' }}
              value={formData.materialCategory}
              onChange={(value) => setFormData({ ...formData, materialCategory: value })}
              placeholder="请选择材料类别"
            >
              {materialCategories.map(cat => (
                <Select.Option key={cat} value={cat}>{cat}</Select.Option>
              ))}
            </Select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>所属赔偿大类 <span style={{ color: 'red' }}>*</span>：</label>
            <Select
              style={{ width: '100%' }}
              value={formData.majorCategory}
              onChange={(value) => setFormData({ ...formData, majorCategory: value })}
              placeholder="请选择赔偿大类"
            >
              {majorCategories.map(cat => (
                <Select.Option key={cat} value={cat}>{cat}</Select.Option>
              ))}
            </Select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>赔偿类型 <span style={{ color: 'red' }}>*</span>：</label>
            <Select
              style={{ width: '100%' }}
              value={formData.compensationType}
              onChange={(value) => setFormData({ ...formData, compensationType: value })}
              placeholder="请选择赔偿类型"
            >
              {compensationTypes.map(type => (
                <Select.Option key={type} value={type}>{type}</Select.Option>
              ))}
            </Select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>赔偿单价 <span style={{ color: 'red' }}>*</span>：</label>
            <InputNumber
              style={{ width: '100%' }}
              value={formData.price}
              onChange={(value) => setFormData({ ...formData, price: value })}
              placeholder="请输入赔偿单价"
              min={0}
              step={0.01}
              prefix="¥"
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>计量单位 <span style={{ color: 'red' }}>*</span>：</label>
            <Select
              style={{ width: '100%' }}
              value={formData.unit}
              onChange={(value) => setFormData({ ...formData, unit: value })}
              placeholder="请选择计量单位"
            >
              {units.map(unit => (
                <Select.Option key={unit} value={unit}>{unit}</Select.Option>
              ))}
            </Select>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CompensationDetails;

