import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Table,
  Input,
  Form,
  Select,
  InputNumber,
  DatePicker,
  message,
  Space,
  Row,
  Col,
  Tabs,
  Popconfirm,
  Upload,
  Drawer,
} from 'antd';
import {
  SaveOutlined,
  PrinterOutlined,
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  CloseOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { getMaterialDetails, getMiscellaneousFeeDetails, getCompensationDetails } from '../store/baseData';

// 赔偿单列表页面
export const CompensationOrderList = ({ onSelectOrder, onBack }) => {
  const [orders, setOrders] = useState([
    {
      id: 1,
      name: '赔偿单-001',
      createDate: '2024-01-15',
      manager: '张三',
    },
    {
      id: 2,
      name: '赔偿单-002',
      createDate: '2024-01-20',
      manager: '李四',
    },
  ]);

  const handleSave = () => {
    message.success('保存成功');
  };

  const handleDelete = (record) => {
    setOrders(orders.filter(o => o.id !== record.id));
    message.success('删除成功');
  };

  const columns = [
    {
      title: '序号',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '赔偿单名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '创建日期',
      dataIndex: 'createDate',
      key: 'createDate',
    },
    {
      title: '单据负责人',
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
            onClick={() => onSelectOrder && onSelectOrder(record)}
          >
            查看详情
          </Button>
          <Popconfirm
            title="确定要删除这个赔偿单吗？"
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

  return (
    <Card>
      {/* 顶部通栏 */}
      <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>赔偿单</h2>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          onClick={handleSave}
        >
          保存
        </Button>
      </div>

      {/* 赔偿单列表 */}
      <Table
        columns={columns}
        dataSource={orders}
        rowKey="id"
        onRow={(record) => ({
          onClick: () => onSelectOrder && onSelectOrder(record),
          style: { cursor: 'pointer' },
        })}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />
    </Card>
  );
};

// 赔偿单详情页面
export const CompensationOrderDetail = ({ order, onBack }) => {
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('material');
  const [isMaterialDrawerVisible, setIsMaterialDrawerVisible] = useState(false);
  const [isFeeDrawerVisible, setIsFeeDrawerVisible] = useState(false);
  const [isCompensationStatusDrawerVisible, setIsCompensationStatusDrawerVisible] = useState(false);

  // 材料类别和品名搜索（用于添加材料抽屉）
  const [materialCategoryFilter, setMaterialCategoryFilter] = useState('');
  const [materialNameFilter, setMaterialNameFilter] = useState('');
  // 材料赔偿情况抽屉的独立过滤条件
  const [statusMaterialCategoryFilter, setStatusMaterialCategoryFilter] = useState('');
  const [statusMaterialNameFilter, setStatusMaterialNameFilter] = useState('');
  const [feeMajorCategoryFilter, setFeeMajorCategoryFilter] = useState('');
  const [feeCategoryFilter, setFeeCategoryFilter] = useState('');

  // 材料数量状态（用于添加材料抽屉）
  const [materialQuantities, setMaterialQuantities] = useState({});

  // 赔偿单信息
  const [orderInfo, setOrderInfo] = useState({
    serialNo: '', // 流水单号
    orderNo: '3/100', // 自动生成，不能修改，展现形式为3/100
    contractNo: '', // 合同编号
    compensationDate: null, // 赔偿日期
    tenantUnit: '', // 承租单位
    contact: '', // 联系人
    reviewer: '', // 审核人
    creator: '', // 制表人
  });

  // 赔偿材料列表
  const [compensationMaterials, setCompensationMaterials] = useState([
    {
      id: 1,
      category: '钢管',
      name: '盘口横杆',
      specification: '48×3.5mm',
      unreturnedQuantity: 10, // 未归还数量
      compensationType: '丢失', // 赔偿类别
      countingUnit: '根',
      lostQuantity: 5, // 丢失数量
      convertedTonnage: 0.005, // 换算吨数
      pricingUnit: '元/根',
      totalRentAmount: 50, // 总租金金额
      compensationUnitPrice: 10, // 赔偿单价
      totalCompensationAmount: 50, // 总赔偿金额
    },
  ]);

  // 杂费信息列表
  const [feeItems, setFeeItems] = useState([
    {
      id: 1,
      materialCategory: '钢管',
      majorCategory: '装卸费',
      feeCategory: '装车费',
      price: 100, // 单价
      unit: '元/吨',
    },
  ]);

  // 附件列表
  const [attachments, setAttachments] = useState([
    {
      id: 1,
      fileName: '合同附件1.pdf',
    },
  ]);

  // 所有材料数据（从基础信息维护获取）
  const [allMaterials, setAllMaterials] = useState([]);
  const [allFees, setAllFees] = useState([]);
  const [compensationTypes, setCompensationTypes] = useState([]);

  // 加载数据的函数
  const loadMaterials = () => {
    try {
      // 从基础信息维护加载材料数据
      const materials = getMaterialDetails();
      setAllMaterials(Array.isArray(materials) ? materials : []);

      // 从基础信息维护加载杂费数据
      const fees = getMiscellaneousFeeDetails();
      setAllFees(Array.isArray(fees) ? fees : []);

      // 从基础信息维护加载赔偿类别数据
      const compensationDetails = getCompensationDetails();
      // 提取唯一的赔偿类别
      const types = [...new Set(compensationDetails.map(item => item.compensationType))];
      setCompensationTypes(types);
    } catch (error) {
      setAllMaterials([]);
      setAllFees([]);
      setCompensationTypes([]);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  // 当打开材料抽屉时，重新加载数据以确保数据最新
  useEffect(() => {
    if (isMaterialDrawerVisible) {
      loadMaterials();
      // 清空过滤条件
      setMaterialCategoryFilter('');
      setMaterialNameFilter('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMaterialDrawerVisible]);

  // 当打开材料赔偿情况抽屉时，重新加载数据
  useEffect(() => {
    if (isCompensationStatusDrawerVisible) {
      loadMaterials();
      // 清空过滤条件
      setStatusMaterialCategoryFilter('');
      setStatusMaterialNameFilter('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCompensationStatusDrawerVisible]);

  // 过滤后的材料列表（用于添加材料抽屉）
  const filteredMaterials = allMaterials.filter(m => {
    if (!m) return false;
    const matchCategory = !materialCategoryFilter || (m.category && m.category.includes(materialCategoryFilter));
    const matchName = !materialNameFilter || (m.name && m.name.includes(materialNameFilter));
    return matchCategory && matchName;
  });

  // 过滤后的材料列表（用于材料赔偿情况抽屉）
  const filteredStatusMaterials = allMaterials.filter(m => {
    if (!m) return false;
    const matchCategory = !statusMaterialCategoryFilter || (m.category && m.category.includes(statusMaterialCategoryFilter));
    const matchName = !statusMaterialNameFilter || (m.name && m.name.includes(statusMaterialNameFilter));
    return matchCategory && matchName;
  });

  // 过滤后的杂费列表（用于抽屉）
  const filteredFees = allFees.filter(f => {
    const matchMajorCategory = !feeMajorCategoryFilter || f.majorCategory.includes(feeMajorCategoryFilter);
    const matchCategory = !feeCategoryFilter || f.feeCategory.includes(feeCategoryFilter);
    return matchMajorCategory && matchCategory;
  });

  const handleSave = () => {
    message.success('保存成功');
  };

  const handlePrint = () => {
    message.info('打印功能待实现');
  };

  const handleAddMaterial = (material) => {
    const quantity = materialQuantities[material.id] || 0;
    if (quantity <= 0) {
      return false; // 返回 false 表示未添加
    }
    
    // 计算换算吨数
    const quantityPerTon = material.quantityPerTon || 1000;
    const convertedTonnage = quantity / quantityPerTon;
    
    const newMaterial = {
      id: Date.now() + Math.random(), // 确保唯一ID
      category: material.category,
      name: material.name,
      specification: material.specification || '',
      unreturnedQuantity: quantity, // 未归还数量
      compensationType: '', // 赔偿类别，需要用户选择
      countingUnit: material.countingUnit || '根',
      lostQuantity: 0, // 丢失数量，默认为0
      convertedTonnage: convertedTonnage, // 换算吨数
      pricingUnit: material.pricingUnit1 || '',
      totalRentAmount: 0, // 总租金金额
      compensationUnitPrice: 0, // 赔偿单价
      totalCompensationAmount: 0, // 总赔偿金额
    };
    setCompensationMaterials([...compensationMaterials, newMaterial]);
    // 清空该材料的数量
    setMaterialQuantities({ ...materialQuantities, [material.id]: 0 });
    return true; // 返回 true 表示添加成功
  };

  const handleDeleteMaterial = (id) => {
    setCompensationMaterials(compensationMaterials.filter(m => m.id !== id));
    message.success('删除成功');
  };

  const handleAddFee = (fee) => {
    // 检查是否已经添加过
    const existingFee = feeItems.find(f => 
      f.materialCategory === fee.materialCategory &&
      f.majorCategory === fee.majorCategory &&
      f.feeCategory === fee.feeCategory
    );
    if (existingFee) {
      message.warning('该杂费已添加');
      return;
    }
    const newFee = {
      ...fee,
      id: fee.id || Date.now(),
    };
    setFeeItems([...feeItems, newFee]);
    message.success('添加成功');
  };

  const handleDeleteFee = (id) => {
    setFeeItems(feeItems.filter(f => f.id !== id));
    message.success('删除成功');
  };

  const handleUpload = (file) => {
    const newAttachment = {
      id: Date.now(),
      fileName: file.name,
    };
    setAttachments([...attachments, newAttachment]);
    message.success('上传成功');
    return false;
  };

  const handleDeleteAttachment = (id) => {
    setAttachments(attachments.filter(a => a.id !== id));
    message.success('删除成功');
  };

  // 赔偿材料表格列
  const compensationMaterialColumns = [
    {
      title: '材料类别',
      dataIndex: 'category',
      key: 'category',
      width: 100,
    },
    {
      title: '材料品名',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '材料规格',
      dataIndex: 'specification',
      key: 'specification',
      width: 120,
    },
    {
      title: '未归还数量',
      dataIndex: 'unreturnedQuantity',
      key: 'unreturnedQuantity',
      width: 120,
      render: (value, record) => (
        <InputNumber
          value={value}
          onChange={(val) => {
            const newVal = val || 0;
            // 重新计算换算吨数
            const materialDetail = allMaterials.find(m =>
              m.category === record.category && m.name === record.name
            );
            const quantityPerTon = materialDetail?.quantityPerTon || 1000;
            const convertedTonnage = newVal / quantityPerTon;
            setCompensationMaterials(compensationMaterials.map(m =>
              m.id === record.id ? { ...m, unreturnedQuantity: newVal, convertedTonnage } : m
            ));
          }}
          min={0}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '赔偿类别',
      dataIndex: 'compensationType',
      key: 'compensationType',
      width: 120,
      render: (value, record) => (
        <Select
          style={{ width: '100%' }}
          value={value}
          onChange={(val) => {
            setCompensationMaterials(compensationMaterials.map(m =>
              m.id === record.id ? { ...m, compensationType: val } : m
            ));
          }}
          placeholder="请选择赔偿类别"
        >
          {compensationTypes.map(type => (
            <Select.Option key={type} value={type}>{type}</Select.Option>
          ))}
        </Select>
      ),
    },
    {
      title: '计数单位',
      dataIndex: 'countingUnit',
      key: 'countingUnit',
      width: 100,
    },
    {
      title: '丢失数量',
      dataIndex: 'lostQuantity',
      key: 'lostQuantity',
      width: 100,
      render: (value, record) => (
        <InputNumber
          value={value}
          onChange={(val) => {
            const newLostQuantity = val || 0;
            // 自动计算总赔偿金额 = 丢失数量 * 赔偿单价
            const totalAmount = newLostQuantity * (record.compensationUnitPrice || 0);
            setCompensationMaterials(compensationMaterials.map(m =>
              m.id === record.id ? { ...m, lostQuantity: newLostQuantity, totalCompensationAmount: totalAmount } : m
            ));
          }}
          min={0}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '换算吨数',
      dataIndex: 'convertedTonnage',
      key: 'convertedTonnage',
      width: 100,
      render: (value) => value ? value.toFixed(3) : '0',
    },
    {
      title: '计价单位',
      dataIndex: 'pricingUnit',
      key: 'pricingUnit',
      width: 100,
    },
    {
      title: '总租金金额',
      dataIndex: 'totalRentAmount',
      key: 'totalRentAmount',
      width: 120,
      render: (value, record) => (
        <InputNumber
          value={value}
          onChange={(val) => {
            setCompensationMaterials(compensationMaterials.map(m =>
              m.id === record.id ? { ...m, totalRentAmount: val || 0 } : m
            ));
          }}
          min={0}
          precision={2}
          style={{ width: '100%' }}
          formatter={(value) => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          parser={(value) => value.replace(/¥\s?|(,*)/g, '')}
        />
      ),
    },
    {
      title: '赔偿单价',
      dataIndex: 'compensationUnitPrice',
      key: 'compensationUnitPrice',
      width: 120,
      render: (value, record) => (
        <InputNumber
          value={value}
          onChange={(val) => {
            const newPrice = val || 0;
            // 自动计算总赔偿金额 = 丢失数量 * 赔偿单价
            const totalAmount = record.lostQuantity * newPrice;
            setCompensationMaterials(compensationMaterials.map(m =>
              m.id === record.id ? { ...m, compensationUnitPrice: newPrice, totalCompensationAmount: totalAmount } : m
            ));
          }}
          min={0}
          precision={2}
          style={{ width: '100%' }}
          formatter={(value) => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          parser={(value) => value.replace(/¥\s?|(,*)/g, '')}
        />
      ),
    },
    {
      title: '总赔偿金额',
      dataIndex: 'totalCompensationAmount',
      key: 'totalCompensationAmount',
      width: 120,
      render: (value, record) => (
        <InputNumber
          value={value}
          onChange={(val) => {
            setCompensationMaterials(compensationMaterials.map(m =>
              m.id === record.id ? { ...m, totalCompensationAmount: val || 0 } : m
            ));
          }}
          min={0}
          precision={2}
          style={{ width: '100%' }}
          formatter={(value) => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          parser={(value) => value.replace(/¥\s?|(,*)/g, '')}
        />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Button
          type="link"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteMaterial(record.id)}
        >
          删除
        </Button>
      ),
    },
  ];

  // 杂费信息表格列
  const feeColumns = [
    {
      title: '材料类别',
      dataIndex: 'materialCategory',
      key: 'materialCategory',
    },
    {
      title: '杂费大类',
      dataIndex: 'majorCategory',
      key: 'majorCategory',
    },
    {
      title: '杂费类别',
      dataIndex: 'feeCategory',
      key: 'feeCategory',
    },
    {
      title: '单价',
      dataIndex: 'price',
      key: 'price',
      render: (value) => `${value} 元`,
    },
    {
      title: '计量单位',
      dataIndex: 'unit',
      key: 'unit',
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Button
          type="link"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteFee(record.id)}
        >
          删除
        </Button>
      ),
    },
  ];

  // 附件表格列
  const attachmentColumns = [
    {
      title: '文件名称',
      dataIndex: 'fileName',
      key: 'fileName',
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Button
          type="link"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteAttachment(record.id)}
        >
          删除
        </Button>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'material',
      label: '赔偿材料信息',
      children: (
        <div>
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsMaterialDrawerVisible(true)}
            >
              添加
            </Button>
          </div>
          <Table
            columns={compensationMaterialColumns}
            dataSource={compensationMaterials}
            rowKey="id"
            pagination={false}
            scroll={{ x: 1500 }}
          />
        </div>
      ),
    },
    {
      key: 'fee',
      label: '杂费信息',
      children: (
        <div>
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsFeeDrawerVisible(true)}
            >
              添加
            </Button>
          </div>
          <Table
            columns={feeColumns}
            dataSource={feeItems}
            rowKey="id"
            pagination={false}
          />
        </div>
      ),
    },
    {
      key: 'attachment',
      label: '附件',
      children: (
        <div>
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-end' }}>
            <Space>
              <Upload
                accept="*/*"
                beforeUpload={handleUpload}
                showUploadList={false}
              >
                <Button icon={<UploadOutlined />}>上传</Button>
              </Upload>
            </Space>
          </div>
          <Table
            columns={attachmentColumns}
            dataSource={attachments}
            rowKey="id"
            pagination={false}
          />
        </div>
      ),
    },
  ];

  return (
    <Card>
      {/* 顶部通栏 */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>赔偿单</h2>
        <Space>
          <Button icon={<SaveOutlined />} onClick={handleSave}>
            保存
          </Button>
          <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>
            打印
          </Button>
          {onBack && (
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={onBack}
            >
              返回
            </Button>
          )}
        </Space>
      </div>

      {/* 赔偿单信息 */}
      <div style={{ marginBottom: '24px' }}>
        {/* 基本信息 */}
        <Card title="赔偿单信息" style={{ marginBottom: '24px' }}>
          <Form form={form} layout="vertical">
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="流水单号">
                  <Input
                    value={orderInfo.serialNo}
                    onChange={(e) => setOrderInfo({ ...orderInfo, serialNo: e.target.value })}
                    placeholder="请输入流水单号"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="赔偿单号">
                  <Input value={orderInfo.orderNo} disabled />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="合同编号">
                  <Input
                    value={orderInfo.contractNo}
                    onChange={(e) => setOrderInfo({ ...orderInfo, contractNo: e.target.value })}
                    placeholder="请输入合同编号"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="赔偿日期">
                  <DatePicker
                    style={{ width: '100%' }}
                    value={orderInfo.compensationDate ? dayjs(orderInfo.compensationDate) : null}
                    onChange={(date) => setOrderInfo({ ...orderInfo, compensationDate: date ? date.format('YYYY-MM-DD') : null })}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="承租单位">
                  <Input
                    value={orderInfo.tenantUnit}
                    onChange={(e) => setOrderInfo({ ...orderInfo, tenantUnit: e.target.value })}
                    placeholder="请输入承租单位"
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Card>

        {/* 补充信息 */}
        <Card title="补充信息">
          <Form form={form} layout="vertical">
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="联系人">
                  <Input
                    value={orderInfo.contact}
                    onChange={(e) => setOrderInfo({ ...orderInfo, contact: e.target.value })}
                    placeholder="请输入联系人"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="审核人">
                  <Input
                    value={orderInfo.reviewer}
                    onChange={(e) => setOrderInfo({ ...orderInfo, reviewer: e.target.value })}
                    placeholder="请输入审核人"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="制表人">
                  <Input
                    value={orderInfo.creator}
                    onChange={(e) => setOrderInfo({ ...orderInfo, creator: e.target.value })}
                    placeholder="请输入制表人"
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Card>
      </div>

      {/* 材料赔偿信息 */}
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span>材料赔偿信息</span>
            <span 
              style={{ 
                color: '#1890ff', 
                cursor: 'pointer', 
                fontWeight: 'normal',
                textDecoration: 'underline'
              }} 
              onClick={() => setIsCompensationStatusDrawerVisible(true)}
            >
              材料赔偿情况
            </span>
          </div>
        }
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
        />
      </Card>

      {/* 添加材料抽屉 */}
      <Drawer
        title="添加材料"
        placement="right"
        width={800}
        open={isMaterialDrawerVisible}
        onClose={() => {
          setIsMaterialDrawerVisible(false);
          // 清空过滤条件
          setMaterialCategoryFilter('');
          setMaterialNameFilter('');
        }}
        extra={
          <Space>
            <Button onClick={() => {
              setIsMaterialDrawerVisible(false);
              // 清空过滤条件
              setMaterialCategoryFilter('');
              setMaterialNameFilter('');
            }}>取消</Button>
            <Button
              type="primary"
              onClick={() => {
                // 批量添加有数量的材料
                let addedCount = 0;
                filteredMaterials.forEach(material => {
                  const quantity = materialQuantities[material.id] || 0;
                  if (quantity > 0) {
                    if (handleAddMaterial(material)) {
                      addedCount++;
                    }
                  }
                });
                if (addedCount > 0) {
                  message.success(`成功添加 ${addedCount} 条材料`);
                  setIsMaterialDrawerVisible(false);
                  // 清空过滤条件
                  setMaterialCategoryFilter('');
                  setMaterialNameFilter('');
                } else {
                  message.warning('请至少填写一条材料的未归还数量');
                }
              }}
            >
              确认
            </Button>
          </Space>
        }
      >
        <div style={{ marginBottom: '16px' }}>
          <Row gutter={16}>
            <Col span={12}>
              <Input
                placeholder="材料类别查找（可选）"
                value={materialCategoryFilter}
                onChange={(e) => setMaterialCategoryFilter(e.target.value)}
                allowClear
              />
            </Col>
            <Col span={12}>
              <Input
                placeholder="品名查找（可选）"
                value={materialNameFilter}
                onChange={(e) => setMaterialNameFilter(e.target.value)}
                allowClear
              />
            </Col>
          </Row>
        </div>
        {filteredMaterials.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            {allMaterials.length === 0 ? (
              <div>
                <p>暂无材料数据</p>
                <p style={{ fontSize: '12px', marginTop: '8px' }}>请先在"基础信息维护-材料管理-材料明细"中添加材料</p>
              </div>
            ) : (
              <div>
                <p>没有找到匹配的材料</p>
                <p style={{ fontSize: '12px', marginTop: '8px' }}>请调整搜索条件</p>
              </div>
            )}
          </div>
        ) : (
          <Table
            columns={[
              {
                title: '品名',
                dataIndex: 'name',
                key: 'name',
              },
              {
                title: '材料规格',
                dataIndex: 'specification',
                key: 'specification',
              },
              {
                title: '未归还数量',
                key: 'unreturnedQuantity',
                width: 150,
                render: (_, record) => (
                  <InputNumber
                    value={materialQuantities[record.id] || 0}
                    onChange={(val) => {
                      setMaterialQuantities({
                        ...materialQuantities,
                        [record.id]: val || 0,
                      });
                    }}
                    min={0}
                    style={{ width: '100%' }}
                    placeholder="请输入数量"
                  />
                ),
              },
            ]}
            dataSource={filteredMaterials}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
            }}
          />
        )}
      </Drawer>

      {/* 添加杂费抽屉 */}
      <Drawer
        title="添加杂费"
        placement="right"
        width={800}
        open={isFeeDrawerVisible}
        onClose={() => {
          setIsFeeDrawerVisible(false);
          setSelectedFees([]);
        }}
        extra={
          <Space>
            <Button onClick={() => setIsFeeDrawerVisible(false)}>取消</Button>
            <Button type="primary" onClick={() => setIsFeeDrawerVisible(false)}>
              确认
            </Button>
          </Space>
        }
      >
        <div style={{ marginBottom: '16px' }}>
          <Row gutter={16}>
            <Col span={12}>
              <Input
                placeholder="杂费大类查找"
                value={feeMajorCategoryFilter}
                onChange={(e) => setFeeMajorCategoryFilter(e.target.value)}
                allowClear
              />
            </Col>
            <Col span={12}>
              <Input
                placeholder="杂费类别查找"
                value={feeCategoryFilter}
                onChange={(e) => setFeeCategoryFilter(e.target.value)}
                allowClear
              />
            </Col>
          </Row>
        </div>
        <Table
          columns={[
            { title: '材料类别', dataIndex: 'materialCategory', key: 'materialCategory' },
            { title: '杂费大类', dataIndex: 'majorCategory', key: 'majorCategory' },
            { title: '杂费类别', dataIndex: 'feeCategory', key: 'feeCategory' },
            { title: '单价', dataIndex: 'price', key: 'price', render: (value) => `${value} 元` },
            { title: '计量单位', dataIndex: 'unit', key: 'unit' },
            {
              title: '操作',
              key: 'action',
              render: (_, record) => (
                <Button
                  type="primary"
                  onClick={() => handleAddFee(record)}
                >
                  确认
                </Button>
              ),
            },
          ]}
          dataSource={filteredFees}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
          }}
        />
      </Drawer>

      {/* 材料赔偿情况抽屉 */}
      <Drawer
        title="材料赔偿情况"
        placement="right"
        width={800}
        open={isCompensationStatusDrawerVisible}
        onClose={() => {
          setIsCompensationStatusDrawerVisible(false);
          // 清空过滤条件
          setStatusMaterialCategoryFilter('');
          setStatusMaterialNameFilter('');
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <Row gutter={16}>
            <Col span={12}>
              <Input
                placeholder="材料类别查找"
                value={statusMaterialCategoryFilter}
                onChange={(e) => setStatusMaterialCategoryFilter(e.target.value)}
                allowClear
              />
            </Col>
            <Col span={12}>
              <Input
                placeholder="品名查找"
                value={statusMaterialNameFilter}
                onChange={(e) => setStatusMaterialNameFilter(e.target.value)}
                allowClear
              />
            </Col>
          </Row>
        </div>
        {filteredStatusMaterials.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            {allMaterials.length === 0 ? (
              <div>
                <p>暂无材料数据</p>
                <p style={{ fontSize: '12px', marginTop: '8px' }}>请先在"基础信息维护-材料管理-材料明细"中添加材料</p>
              </div>
            ) : (
              <div>
                <p>没有找到匹配的材料</p>
                <p style={{ fontSize: '12px', marginTop: '8px' }}>请调整搜索条件</p>
              </div>
            )}
          </div>
        ) : (
          <Table
            columns={[
              { title: '品名', dataIndex: 'name', key: 'name' },
              { title: '材料规格', dataIndex: 'specification', key: 'specification' },
              { 
                title: '已赔偿材料', 
                key: 'compensated',
                render: (_, record) => {
                  // 计算该材料的已赔偿数量
                  const compensatedMaterials = compensationMaterials.filter(
                    m => m.category === record.category && m.name === record.name
                  );
                  const totalCompensated = compensatedMaterials.reduce((sum, m) => sum + (m.lostQuantity || 0), 0);
                  return totalCompensated;
                }
              },
              { 
                title: '未归还材料', 
                key: 'unreturned',
                render: (_, record) => {
                  // 计算该材料的未归还数量
                  const unreturnedMaterials = compensationMaterials.filter(
                    m => m.category === record.category && m.name === record.name
                  );
                  const totalUnreturned = unreturnedMaterials.reduce((sum, m) => sum + (m.unreturnedQuantity || 0), 0);
                  return totalUnreturned;
                }
              },
            ]}
            dataSource={filteredStatusMaterials}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
            }}
          />
        )}
      </Drawer>
    </Card>
  );
};
