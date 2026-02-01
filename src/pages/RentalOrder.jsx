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
import { getMaterialDetails, getMiscellaneousFeeDetails } from '../store/baseData';

// const { TextArea } = Input; // 未使用，暂时注释

// 租出单列表页面
export const RentalOrderList = ({ onSelectOrder, onBack }) => {
  const [orders, setOrders] = useState([
    {
      id: 1,
      name: '租出单-001',
      createDate: '2024-01-15',
      manager: '张三',
    },
    {
      id: 2,
      name: '租出单-002',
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
      title: '租出单名称',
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
            title="确定要删除这个租出单吗？"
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
        <h2 style={{ margin: 0 }}>租出单</h2>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          onClick={handleSave}
        >
          保存
        </Button>
      </div>

      {/* 租出单列表 */}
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

// 租出单详情页面
export const RentalOrderDetail = ({ order, onBack }) => {
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('rental');
  const [isMaterialDrawerVisible, setIsMaterialDrawerVisible] = useState(false);
  const [isFeeDrawerVisible, setIsFeeDrawerVisible] = useState(false);
  const [isRentalStatusDrawerVisible, setIsRentalStatusDrawerVisible] = useState(false);

  // 材料类别和品名搜索
  const [materialCategoryFilter, setMaterialCategoryFilter] = useState('');
  const [materialNameFilter, setMaterialNameFilter] = useState('');
  const [feeMajorCategoryFilter, setFeeMajorCategoryFilter] = useState('');
  const [feeCategoryFilter, setFeeCategoryFilter] = useState('');

  // 材料数量状态（用于添加材料抽屉）
  const [materialQuantities, setMaterialQuantities] = useState({});

  // 租出单信息
  const [orderInfo, setOrderInfo] = useState({
    orderNo: '3/100', // 自动生成，不能修改
    rentDate: null,
    tenantUnit: '',
    projectName: '',
    outboundNo: '',
    deliveryLocation: '',
    serialNo: '',
    creator: '',
    shipper: '',
    tenantPicker: '',
    carrier: '',
    tenantManager: '',
    contact: '',
    transportVehicleNo: '', // 运输车号
  });

  // 租出材料列表
  const [rentalMaterials, setRentalMaterials] = useState([
    {
      id: 1,
      category: '钢管',
      name: '盘口横杆',
      specification: '48×3.5mm',
      quantity: 100,
      countingUnit: '根',
      dailyRent: 0.5,
      pricingUnit: '元/根',
      remark: '',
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
      tonnage: 0, // 吨数
      totalPrice: 0, // 总价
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

  // 加载数据的函数
  const loadMaterials = () => {
    try {
      // 从基础信息维护加载材料数据
      const materials = getMaterialDetails();
      setAllMaterials(Array.isArray(materials) ? materials : []);

      // 从基础信息维护加载杂费数据
      const fees = getMiscellaneousFeeDetails();
      setAllFees(Array.isArray(fees) ? fees : []);
    } catch (error) {
      setAllMaterials([]);
      setAllFees([]);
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

  // 当材料列表变化时，自动更新杂费信息中的吨数和价格
  useEffect(() => {
    setFeeItems(prevFeeItems => prevFeeItems.map(fee => {
      const tonnage = calculateTonnageByCategory(fee.materialCategory, rentalMaterials);
      const totalPrice = fee.price * tonnage;
      return { ...fee, tonnage, totalPrice };
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rentalMaterials, allMaterials]);

  // 根据材料类别计算该类别下所有材料的总吨数
  const calculateTonnageByCategory = (materialCategory, materialsList) => {
    let totalTonnage = 0;
    (materialsList || rentalMaterials).forEach(material => {
      if (material.category === materialCategory) {
        // 查找该材料的详细信息以获取quantityPerTon
        const materialDetail = allMaterials.find(m =>
          m.category === material.category && m.name === material.name
        );
        if (materialDetail && materialDetail.quantityPerTon) {
          totalTonnage += material.quantity / materialDetail.quantityPerTon;
        }
      }
    });
    return totalTonnage;
  };

  // 过滤后的材料列表（用于抽屉）
  const filteredMaterials = allMaterials.filter(m => {
    if (!m) return false;
    const matchCategory = !materialCategoryFilter || (m.category && m.category.includes(materialCategoryFilter));
    const matchName = !materialNameFilter || (m.name && m.name.includes(materialNameFilter));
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
    const newMaterial = {
      id: Date.now() + Math.random(), // 确保唯一ID
      category: material.category,
      name: material.name,
      specification: material.specification || '',
      quantity: quantity,
      countingUnit: material.countingUnit || '根',
      dailyRent: material.dailyRent || 0,
      pricingUnit: material.pricingUnit1 || '',
      remark: '',
    };
    setRentalMaterials([...rentalMaterials, newMaterial]);
    // 清空该材料的数量
    setMaterialQuantities({ ...materialQuantities, [material.id]: 0 });
    return true; // 返回 true 表示添加成功
  };

  const handleDeleteMaterial = (id) => {
    setRentalMaterials(rentalMaterials.filter(m => m.id !== id));
    message.success('删除成功');
  };

  const handleAddFee = (fee) => {
    // 自动计算吨数
    const tonnage = calculateTonnageByCategory(fee.materialCategory, rentalMaterials);
    // 自动计算总价
    const totalPrice = fee.price * tonnage;

    const newFee = {
      ...fee,
      id: Date.now(),
      tonnage: tonnage,
      totalPrice: totalPrice,
    };
    setFeeItems([...feeItems, newFee]);
    setIsFeeDrawerVisible(false);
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

  // 租出材料表格列
  const rentalMaterialColumns = [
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
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      render: (value, record) => (
        <InputNumber
          value={value}
          onChange={(val) => {
            setRentalMaterials(rentalMaterials.map(m =>
              m.id === record.id ? { ...m, quantity: val } : m
            ));
          }}
          min={0}
          style={{ width: '100%' }}
        />
      ),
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
      render: (value) => `${value} 元`,
    },
    {
      title: '计价单位',
      dataIndex: 'pricingUnit',
      key: 'pricingUnit',
      width: 100,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      render: (value, record) => (
        <Input
          value={value}
          onChange={(e) => {
            setRentalMaterials(rentalMaterials.map(m =>
              m.id === record.id ? { ...m, remark: e.target.value } : m
            ));
          }}
          placeholder="请输入备注"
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
      title: '吨数',
      dataIndex: 'tonnage',
      key: 'tonnage',
      render: (value, record) => (
        <InputNumber
          value={value}
          onChange={(val) => {
            const newTonnage = val || 0;
            const newTotalPrice = record.price * newTonnage;
            setFeeItems(feeItems.map(f =>
              f.id === record.id ? { ...f, tonnage: newTonnage, totalPrice: newTotalPrice } : f
            ));
          }}
          min={0}
          precision={2}
          style={{ width: '100%' }}
        />
      ),
    },
    {
      title: '价格',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (value, record) => (
        <InputNumber
          value={value}
          onChange={(val) => {
            setFeeItems(feeItems.map(f =>
              f.id === record.id ? { ...f, totalPrice: val || 0 } : f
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
      key: 'rental',
      label: '租出材料',
      children: (
        <Table
          columns={rentalMaterialColumns}
          dataSource={rentalMaterials}
          rowKey="id"
          pagination={false}
        />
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
        <h2 style={{ margin: 0 }}>租出单</h2>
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

      {/* 租出单信息 */}
      <div style={{ marginBottom: '24px' }}>
        {/* 基本信息 */}
        <Card title="基本信息" style={{ marginBottom: '24px' }}>
          <Form form={form} layout="vertical">
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="出租单号">
                  <Input value={orderInfo.orderNo} disabled />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="出租日期">
                  <DatePicker
                    style={{ width: '100%' }}
                    value={orderInfo.rentDate ? dayjs(orderInfo.rentDate) : null}
                    onChange={(date) => setOrderInfo({ ...orderInfo, rentDate: date ? date.format('YYYY-MM-DD') : null })}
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
              <Col span={8}>
                <Form.Item label="施工项目">
                  <Input
                    value={orderInfo.projectName}
                    onChange={(e) => setOrderInfo({ ...orderInfo, projectName: e.target.value })}
                    placeholder="请输入施工项目"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="发货地点">
                  <Input
                    value={orderInfo.deliveryLocation}
                    onChange={(e) => setOrderInfo({ ...orderInfo, deliveryLocation: e.target.value })}
                    placeholder="请输入发货地点"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="流水单号">
                  <Input
                    value={orderInfo.serialNo}
                    onChange={(e) => setOrderInfo({ ...orderInfo, serialNo: e.target.value })}
                    placeholder="请输入流水单号"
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
                <Form.Item label="制表人">
                  <Input
                    value={orderInfo.creator}
                    onChange={(e) => setOrderInfo({ ...orderInfo, creator: e.target.value })}
                    placeholder="请输入制表人"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="发货人">
                  <Input
                    value={orderInfo.shipper}
                    onChange={(e) => setOrderInfo({ ...orderInfo, shipper: e.target.value })}
                    placeholder="请输入发货人"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="承租方提货人">
                  <Input
                    value={orderInfo.tenantPicker}
                    onChange={(e) => setOrderInfo({ ...orderInfo, tenantPicker: e.target.value })}
                    placeholder="请输入承租方提货人"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="承运人">
                  <Input
                    value={orderInfo.carrier}
                    onChange={(e) => setOrderInfo({ ...orderInfo, carrier: e.target.value })}
                    placeholder="请输入承运人"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="承租方负责人">
                  <Input
                    value={orderInfo.tenantManager}
                    onChange={(e) => setOrderInfo({ ...orderInfo, tenantManager: e.target.value })}
                    placeholder="请输入承租方负责人"
                  />
                </Form.Item>
              </Col>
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
                <Form.Item label="运输车号">
                  <Input
                    value={orderInfo.transportVehicleNo}
                    onChange={(e) => setOrderInfo({ ...orderInfo, transportVehicleNo: e.target.value })}
                    placeholder="请输入运输车号"
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Card>
      </div>

      {/* 材料租出信息 */}
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span>材料租出信息</span>
            <span style={{ color: '#1890ff', cursor: 'pointer', fontWeight: 'normal' }} onClick={() => setIsRentalStatusDrawerVisible(true)}>
              材料租出情况
            </span>
          </div>
        }
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsMaterialDrawerVisible(true)}
          >
            添加
          </Button>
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
                  message.warning('请至少填写一条材料的本次出租件数');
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
                title: '非本次出租数量',
                key: 'nonRental',
                render: () => '0'
              },
              {
                title: '库存数量',
                key: 'stock',
                render: () => '1000'
              },
              {
                title: '本次出租件数',
                key: 'rentalQuantity',
                render: (_, record) => (
                  <InputNumber
                    min={0}
                    placeholder="请输入数量"
                    style={{ width: '100%' }}
                    value={materialQuantities[record.id] || 0}
                    onChange={(value) => {
                      setMaterialQuantities({ ...materialQuantities, [record.id]: value || 0 });
                    }}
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
        onClose={() => setIsFeeDrawerVisible(false)}
        extra={
          <Space>
            <Button onClick={() => setIsFeeDrawerVisible(false)}>取消</Button>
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

      {/* 材料租出情况抽屉 */}
      <Drawer
        title="材料租出情况"
        placement="right"
        width={800}
        open={isRentalStatusDrawerVisible}
        onClose={() => setIsRentalStatusDrawerVisible(false)}
      >
        <div style={{ marginBottom: '16px' }}>
          <Row gutter={16}>
            <Col span={12}>
              <Input
                placeholder="材料类别查找"
                value={materialCategoryFilter}
                onChange={(e) => setMaterialCategoryFilter(e.target.value)}
                allowClear
              />
            </Col>
            <Col span={12}>
              <Input
                placeholder="品名查找"
                value={materialNameFilter}
                onChange={(e) => setMaterialNameFilter(e.target.value)}
                allowClear
              />
            </Col>
          </Row>
        </div>
        <Table
          columns={[
            { title: '品名', dataIndex: 'name', key: 'name' },
            { title: '材料规格', dataIndex: 'specification', key: 'specification' },
            { title: '非本次租出', key: 'nonRental', render: () => '0' },
            { title: '本次租出', key: 'currentRental', render: () => '100' },
            { title: '共计租出', key: 'totalRental', render: () => '100' },
            { title: '预计租出', key: 'expectedRental', render: () => '200' },
          ]}
          dataSource={filteredMaterials}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
          }}
        />
      </Drawer>
    </Card>
  );
};

