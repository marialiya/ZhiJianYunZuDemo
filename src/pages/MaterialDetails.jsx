import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Input, Select, InputNumber, message, Popconfirm, Space, Upload } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { getMaterialDetails, updateMaterialDetails } from '../store/baseData';

const MaterialDetails = () => {
  const [materials, setMaterials] = useState([]);

  // 从全局数据存储加载数据
  useEffect(() => {
    const data = getMaterialDetails();
    setMaterials(data);
  }, []);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [formData, setFormData] = useState({
    category: '',
    name: '',
    specification: '',
    quantityPerTon: null,
    countingUnit: '',
    dailyRent: null,
    pricingUnit1: '',
    conversionRatio1: null,
    pricingUnit2: '',
    conversionRatio2: null,
    pricingUnit3: '',
    conversionRatio3: null,
  });

  const categories = ['钢管', '扣件', '套管', '脚手架', '横杆', '立杆', '斜杆', '底座', '顶托', '模板', '木方', '支撑', '连接件', '紧固件', '防护网', '安全帽', '安全带', '警示牌', '围挡', '其他'];
  const countingUnits = ['根', '个', '件', '块', '片', '米', '吨', '公斤', '立方', '平米'];
  const pricingUnits = ['元/个', '元/根', '元/吨', '元/处', '元/公斤', '元/件', '元/块', '元/立方', '元/米', '元/片', '元/平米'];

  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '类别',
      dataIndex: 'category',
      key: 'category',
      width: 100,
    },
    {
      title: '品名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '规格',
      dataIndex: 'specification',
      key: 'specification',
      width: 120,
    },
    {
      title: '每吨数量',
      dataIndex: 'quantityPerTon',
      key: 'quantityPerTon',
      width: 100,
    },
    {
      title: '计数单位',
      dataIndex: 'countingUnit',
      key: 'countingUnit',
      width: 100,
    },
    {
      title: '日租金',
      dataIndex: 'dailyRent',
      key: 'dailyRent',
      width: 100,
    },
    {
      title: '计价单位1',
      dataIndex: 'pricingUnit1',
      key: 'pricingUnit1',
      width: 120,
    },
    {
      title: '换算比例1',
      dataIndex: 'conversionRatio1',
      key: 'conversionRatio1',
      width: 120,
    },
    {
      title: '计价单位2',
      dataIndex: 'pricingUnit2',
      key: 'pricingUnit2',
      width: 120,
    },
    {
      title: '换算比例2',
      dataIndex: 'conversionRatio2',
      key: 'conversionRatio2',
      width: 120,
    },
    {
      title: '计价单位3',
      dataIndex: 'pricingUnit3',
      key: 'pricingUnit3',
      width: 120,
    },
    {
      title: '换算比例3',
      dataIndex: 'conversionRatio3',
      key: 'conversionRatio3',
      width: 120,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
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
            title="确定要删除这条材料吗？"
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
    setEditingMaterial(null);
    setFormData({
      category: '',
      name: '',
      specification: '',
      quantityPerTon: null,
      countingUnit: '',
      dailyRent: null,
      pricingUnit1: '',
      conversionRatio1: null,
      pricingUnit2: '',
      conversionRatio2: null,
      pricingUnit3: '',
      conversionRatio3: null,
    });
    setIsModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingMaterial(record);
    setFormData(record);
    setIsModalVisible(true);
  };

  const handleDelete = (id) => {
    const newMaterials = materials.filter(mat => mat.id !== id);
    setMaterials(newMaterials);
    updateMaterialDetails(newMaterials);
    message.success('删除成功');
  };

  const handleModalOk = () => {
    if (!formData.category || !formData.name || !formData.pricingUnit1) {
      message.error('请填写必填字段');
      return;
    }

    let newMaterials;
    if (editingMaterial) {
      newMaterials = materials.map(mat =>
        mat.id === editingMaterial.id ? { ...formData, id: editingMaterial.id } : mat
      );
      setMaterials(newMaterials);
      message.success('修改成功');
    } else {
      const newId = Math.max(...materials.map(m => m.id), 0) + 1;
      newMaterials = [...materials, { ...formData, id: newId }];
      setMaterials(newMaterials);
      message.success('新增成功');
    }

    // 更新全局数据存储
    updateMaterialDetails(newMaterials);
    setIsModalVisible(false);
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
  };

  const handleImport = (file) => {
    // 这里可以实现Excel导入逻辑
    message.info('Excel导入功能待实现');
    return false;
  };

  return (
    <div>
      <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>材料明细</h2>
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
            新增材料
          </Button>
        </Space>
      </div>
      <Table
        columns={columns}
        dataSource={materials}
        rowKey="id"
        scroll={{ x: 1500 }}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />
      <Modal
        title={editingMaterial ? '编辑材料' : '新增材料'}
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText="确定"
        cancelText="取消"
        width={800}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>类别 <span style={{ color: 'red' }}>*</span>：</label>
            <Select
              style={{ width: '100%' }}
              value={formData.category}
              onChange={(value) => setFormData({ ...formData, category: value })}
              placeholder="请选择类别"
            >
              {categories.map(cat => (
                <Select.Option key={cat} value={cat}>{cat}</Select.Option>
              ))}
            </Select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>品名 <span style={{ color: 'red' }}>*</span>：</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="请输入品名"
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>规格：</label>
            <Input
              value={formData.specification}
              onChange={(e) => setFormData({ ...formData, specification: e.target.value })}
              placeholder="请输入规格"
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>每吨数量：</label>
            <InputNumber
              style={{ width: '100%' }}
              value={formData.quantityPerTon}
              onChange={(value) => setFormData({ ...formData, quantityPerTon: value })}
              placeholder="请输入每吨数量"
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>计数单位：</label>
            <Select
              style={{ width: '100%' }}
              value={formData.countingUnit}
              onChange={(value) => setFormData({ ...formData, countingUnit: value })}
              placeholder="请选择计数单位"
            >
              {countingUnits.map(unit => (
                <Select.Option key={unit} value={unit}>{unit}</Select.Option>
              ))}
            </Select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>日租金：</label>
            <InputNumber
              style={{ width: '100%' }}
              value={formData.dailyRent}
              onChange={(value) => setFormData({ ...formData, dailyRent: value })}
              placeholder="请输入日租金"
              min={0}
              step={0.01}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>计价单位1（默认单位）<span style={{ color: 'red' }}>*</span>：</label>
            <Select
              style={{ width: '100%' }}
              value={formData.pricingUnit1}
              onChange={(value) => setFormData({ ...formData, pricingUnit1: value })}
              placeholder="请选择计价单位1"
            >
              {pricingUnits.map(unit => (
                <Select.Option key={unit} value={unit}>{unit}</Select.Option>
              ))}
            </Select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>换算比例1：</label>
            <InputNumber
              style={{ width: '100%' }}
              value={formData.conversionRatio1}
              onChange={(value) => setFormData({ ...formData, conversionRatio1: value })}
              placeholder="请输入换算比例1"
              min={0}
              step={0.01}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>计价单位2：</label>
            <Select
              style={{ width: '100%' }}
              value={formData.pricingUnit2}
              onChange={(value) => setFormData({ ...formData, pricingUnit2: value })}
              placeholder="请选择计价单位2（可选）"
              allowClear
            >
              {pricingUnits.map(unit => (
                <Select.Option key={unit} value={unit}>{unit}</Select.Option>
              ))}
            </Select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>换算比例2：</label>
            <InputNumber
              style={{ width: '100%' }}
              value={formData.conversionRatio2}
              onChange={(value) => setFormData({ ...formData, conversionRatio2: value })}
              placeholder="请输入换算比例2"
              min={0}
              step={0.01}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>计价单位3：</label>
            <Select
              style={{ width: '100%' }}
              value={formData.pricingUnit3}
              onChange={(value) => setFormData({ ...formData, pricingUnit3: value })}
              placeholder="请选择计价单位3（可选）"
              allowClear
            >
              {pricingUnits.map(unit => (
                <Select.Option key={unit} value={unit}>{unit}</Select.Option>
              ))}
            </Select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>换算比例3：</label>
            <InputNumber
              style={{ width: '100%' }}
              value={formData.conversionRatio3}
              onChange={(value) => setFormData({ ...formData, conversionRatio3: value })}
              placeholder="请输入换算比例3"
              min={0}
              step={0.01}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MaterialDetails;

