import React, { useState, useEffect } from 'react';
import {
  Layout,
  Card,
  Button,
  Tabs,
  Table,
  Modal,
  Input,
  Form,
  Select,
  InputNumber,
  DatePicker,
  message,
  Space,
  Row,
  Col,
  Menu,
  Checkbox,
} from 'antd';
import {
  SaveOutlined,
  PrinterOutlined,
  EditOutlined,
  ArrowLeftOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  AppstoreOutlined,
  FileTextOutlined,
  ExportOutlined,
  ImportOutlined,
  DollarOutlined,
  AccountBookOutlined,
  FileDoneOutlined,
  PlusOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { getMaterialsByCategory, getMaterialDetails, getCompensationDetails, updateMaterialDetails } from '../store/baseData';
import { RentalOrderList, RentalOrderDetail } from './RentalOrder';
import { ReturnOrderList, ReturnOrderDetail } from './ReturnOrder';
import { CompensationOrderList, CompensationOrderDetail } from './CompensationOrder';
import { MaterialStatementList, MaterialStatementDetail } from './MaterialStatement';

const { Sider, Content } = Layout;
const { RangePicker } = DatePicker;

const RentalContract = ({ project, onBack }) => {
  const [contractForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('material');
  const [isPricingModalVisible, setIsPricingModalVisible] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeMenuKey, setActiveMenuKey] = useState('contract');
  const [pricingData, setPricingData] = useState([]);
  const [selectedRentalOrder, setSelectedRentalOrder] = useState(null);
  const [selectedReturnOrder, setSelectedReturnOrder] = useState(null);
  const [selectedCompensationOrder, setSelectedCompensationOrder] = useState(null);
  const [selectedMaterialStatement, setSelectedMaterialStatement] = useState(null);
  const [materialStatements, setMaterialStatements] = useState([
    {
      id: 1,
      name: '物料对账单-001',
      createDate: '2024-01-15',
      manager: '张三',
      detailItems: [
        { id: 1, date: '2024-01-10', docType: '租出单', docNo: 'ZC-2024-001', productName: '盘口横杆', specification: '48×3.5mm', rentQuantity: 100, countQuantity: 100, countUnit: '根' },
        { id: 2, date: '2024-01-12', docType: '归还单', docNo: 'GH-2024-001', productName: '盘口横杆', specification: '48×3.5mm', rentQuantity: 20, countQuantity: 20, countUnit: '根' },
      ],
    },
    {
      id: 2,
      name: '物料对账单-002',
      createDate: '2024-01-20',
      manager: '李四',
      detailItems: [],
    },
  ]);
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);

  // 合同详情
  const [contractDetail, setContractDetail] = useState({
    contractNo: '',
    contractName: '',
    startDate: null,
    endDate: null,
    rentalStation: '',
    companyName: '',
    tenantUnit: '',
    taxRate: 0,
    operator: '',
  });

  // 结算周期
  const [settlementConfig, setSettlementConfig] = useState({
    calculationType: 'both', // both: 算头又算尾, headOnly: 算头不算尾, tailOnly: 算尾不算头, neither: 头尾都不算
    rentThreshold: 80,
    settlementCycle: 'monthly', // monthly: 按月, weekly: 按周, daily: 按日
  });

  // 材料明细（按类别分组）
  const [materials, setMaterials] = useState([]);

  // 赔偿明细
  const [compensations, setCompensations] = useState([]);

  // 加载数据的函数
  const loadData = () => {
    // 加载材料信息（按类别分组）
    const materialData = getMaterialsByCategory();
    setMaterials(materialData);

    // 加载赔偿信息
    const compensationData = getCompensationDetails();
    // 转换数据结构以匹配表格显示
    const formattedCompensations = compensationData.map(item => ({
      id: item.id,
      materialCategory: item.materialCategory,
      majorCategory: item.majorCategory,
      compensationType: item.compensationType,
      unitPrice: item.price,
      unit: item.unit,
    }));
    setCompensations(formattedCompensations);
  };

  // 从全局数据存储加载数据
  useEffect(() => {
    loadData();
  }, []);

  // 当切换到租赁合同时，刷新数据以确保数据一致性
  useEffect(() => {
    if (activeMenuKey === 'contract') {
      loadData();
    }
  }, [activeMenuKey]);

  const handleSave = () => {
    message.success('保存成功');
  };

  const handlePrint = () => {
    message.info('打印功能待实现');
  };

  const handleEditPricing = (record) => {
    setEditingMaterial(record);
    // 根据材料类别从全局数据存储加载对应的材料明细
    const allMaterials = getMaterialDetails();
    const categoryMaterials = allMaterials.filter(m => m.category === record.categoryName);

    // 转换为弹窗表格所需的数据格式
    const standards = categoryMaterials.map(m => ({
      id: m.id,
      category: m.category,
      productName: m.name,
      specification: m.specification || '',
      countUnit: m.countingUnit || '',
      dailyRent: m.dailyRent || 0,
      pricingUnit1: m.pricingUnit1 ? m.pricingUnit1.replace('元/', '') : '',
      conversionRatio1: m.conversionRatio1 || 1,
      pricingUnit2: m.pricingUnit2 ? m.pricingUnit2.replace('元/', '') : '',
      conversionRatio2: m.conversionRatio2 || null,
      pricingUnit3: m.pricingUnit3 ? m.pricingUnit3.replace('元/', '') : '',
      conversionRatio3: m.conversionRatio3 || null,
      lastModifier: '系统', // 实际应该从用户信息获取
      lastModifyTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    }));

    setPricingData(standards);
    setIsPricingModalVisible(true);
  };

  const handlePricingModalOk = async () => {
    try {
      // 更新全局材料明细数据
      const allMaterials = getMaterialDetails();
      const updatedMaterials = allMaterials.map(material => {
        const updatedItem = pricingData.find(p => p.id === material.id);
        if (updatedItem) {
          return {
            ...material,
            dailyRent: updatedItem.dailyRent,
            conversionRatio1: updatedItem.conversionRatio1,
            conversionRatio2: updatedItem.conversionRatio2,
            conversionRatio3: updatedItem.conversionRatio3,
            pricingUnit1: updatedItem.pricingUnit1 ? `元/${updatedItem.pricingUnit1}` : material.pricingUnit1,
            pricingUnit2: updatedItem.pricingUnit2 ? `元/${updatedItem.pricingUnit2}` : material.pricingUnit2,
            pricingUnit3: updatedItem.pricingUnit3 ? `元/${updatedItem.pricingUnit3}` : material.pricingUnit3,
          };
        }
        return material;
      });

      // 更新全局数据存储
      updateMaterialDetails(updatedMaterials);

      // 重新加载材料信息（按类别分组）
      const materialData = getMaterialsByCategory();
      setMaterials(materialData);

      setIsPricingModalVisible(false);
      message.success('保存成功');
    } catch (error) {
      console.error('保存失败:', error);
      message.error('保存失败');
    }
  };

  const handlePricingModalCancel = () => {
    setIsPricingModalVisible(false);
    setPricingData([]);
  };

  const handlePricingDataChange = (id, field, value) => {
    setPricingData(pricingData.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        // 如果修改的是换算比例1，同步更新日租金（绑定换算比例1）
        if (field === 'conversionRatio1' && value) {
          const baseDailyRent = item.dailyRent / (item.conversionRatio1 || 1);
          updated.dailyRent = baseDailyRent * value;
        }
        return updated;
      }
      return item;
    }));
  };

  const materialColumns = [
    {
      title: '序号',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '类别名称',
      dataIndex: 'categoryName',
      key: 'categoryName',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => handleEditPricing(record)}
        >
          修改计价标准
        </Button>
      ),
    },
  ];

  const compensationColumns = [
    {
      title: '序号',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '材料类别',
      dataIndex: 'materialCategory',
      key: 'materialCategory',
    },
    {
      title: '赔偿大类',
      dataIndex: 'majorCategory',
      key: 'majorCategory',
    },
    {
      title: '赔偿类型',
      dataIndex: 'compensationType',
      key: 'compensationType',
    },
    {
      title: '赔偿单价',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      render: (value) => `${value} 元`,
    },
    {
      title: '计量单位',
      dataIndex: 'unit',
      key: 'unit',
    },
  ];

  // 材料类别列表
  const materialCategories = [
    { id: 1, name: '钢管' },
    { id: 2, name: '扣件' },
    { id: 3, name: '套管' },
    { id: 4, name: '脚手架' },
    { id: 5, name: '横杆' },
    { id: 6, name: '立杆' },
    { id: 7, name: '斜杆' },
    { id: 8, name: '底座' },
    { id: 9, name: '顶托' },
    { id: 10, name: '模板' },
    { id: 11, name: '木方' },
    { id: 12, name: '支撑' },
    { id: 13, name: '连接件' },
    { id: 14, name: '紧固件' },
    { id: 15, name: '防护网' },
    { id: 16, name: '安全帽' },
    { id: 17, name: '安全带' },
    { id: 18, name: '警示牌' },
    { id: 19, name: '围挡' },
    { id: 20, name: '其他' },
  ];

  // 处理录入按钮点击
  const handleAddMaterial = () => {
    setSelectedCategories([]);
    setIsCategoryModalVisible(true);
  };

  // 处理全选
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedCategories(materialCategories.map(cat => cat.id));
    } else {
      setSelectedCategories([]);
    }
  };

  // 处理单个类别选择
  const handleCategoryChange = (categoryId, checked) => {
    if (checked) {
      setSelectedCategories([...selectedCategories, categoryId]);
    } else {
      setSelectedCategories(selectedCategories.filter(id => id !== categoryId));
    }
  };

  // 处理确认按钮
  const handleCategoryModalOk = () => {
    if (selectedCategories.length === 0) {
      message.warning('请至少选择一个材料类别');
      return;
    }
    // TODO: 这里可以添加将选中的类别添加到材料列表的逻辑
    message.success(`已选择 ${selectedCategories.length} 个材料类别`);
    setIsCategoryModalVisible(false);
    setSelectedCategories([]);
    // 重新加载数据
    loadData();
  };

  // 处理取消按钮
  const handleCategoryModalCancel = () => {
    setIsCategoryModalVisible(false);
    setSelectedCategories([]);
  };

  const tabItems = [
    {
      key: 'material',
      label: '材料信息',
      children: (
        <div>
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddMaterial}
            >
              录入
            </Button>
          </div>
          <Table
            columns={materialColumns}
            dataSource={materials}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
            }}
          />
        </div>
      ),
    },
    {
      key: 'compensation',
      label: '赔偿信息',
      children: (
        <Table
          columns={compensationColumns}
          dataSource={compensations}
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

  // 左侧菜单项
  const menuItems = [
    {
      key: 'overview',
      icon: <AppstoreOutlined />,
      label: '项目总览',
    },
    {
      key: 'contract',
      icon: <FileTextOutlined />,
      label: '租赁合同',
    },
    {
      key: 'rental',
      icon: <ExportOutlined />,
      label: '租出单',
    },
    {
      key: 'return',
      icon: <ImportOutlined />,
      label: '归还单',
    },
    {
      key: 'compensation',
      icon: <DollarOutlined />,
      label: '赔偿单',
    },
    {
      key: 'materialStatement',
      icon: <UnorderedListOutlined />,
      label: '物料对账单',
    },
    {
      key: 'statement',
      icon: <AccountBookOutlined />,
      label: '财务对账单',
    },
    {
      key: 'settlement',
      icon: <FileDoneOutlined />,
      label: '财务结算单',
    },
  ];

  // 渲染内容区域
  const renderContent = () => {
    if (activeMenuKey === 'overview') {
      return (
        <Card>
          <h2>项目总览</h2>
          <p>项目总览内容待开发...</p>
        </Card>
      );
    }

    if (activeMenuKey === 'contract') {
      return (
        <Card>
          {/* 顶部通栏 */}
          <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0 }}>租赁合同</h2>
            <Space>
              <Button icon={<SaveOutlined />} onClick={handleSave}>
                保存
              </Button>
              <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>
                打印
              </Button>
            </Space>
          </div>

          {/* 合同详情 */}
          <Card title="合同详情" style={{ marginBottom: '24px' }}>
            <Form form={contractForm} layout="vertical">
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item label="合同编号" name="contractNo">
                    <Input placeholder="请输入合同编号" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="合同名称" name="contractName">
                    <Input placeholder="请输入合同名称" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="合同起始日期" name="startDate">
                    <DatePicker style={{ width: '100%' }} placeholder="请选择起始日期" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="合同截止日期" name="endDate">
                    <DatePicker style={{ width: '100%' }} placeholder="请选择截止日期" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="租赁站名称" name="rentalStation">
                    <Input placeholder="请输入租赁站名称" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="所属公司名称" name="companyName">
                    <Input placeholder="请输入所属公司名称" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="承租单位名称" name="tenantUnit">
                    <Input placeholder="请输入承租单位名称" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="税率" name="taxRate">
                    <InputNumber
                      style={{ width: '100%' }}
                      placeholder="请输入税率"
                      min={0}
                      max={100}
                      addonAfter="%"
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="操作人" name="operator">
                    <Input placeholder="请输入操作人" />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>

          {/* 结算周期 */}
          <Card title="结算周期" style={{ marginBottom: '24px' }}>
            <Form layout="vertical">
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item label="算头/算尾">
                    <Select
                      value={settlementConfig.calculationType}
                      onChange={(value) => setSettlementConfig({ ...settlementConfig, calculationType: value })}
                      style={{ width: '100%' }}
                    >
                      <Select.Option value="both">算头又算尾</Select.Option>
                      <Select.Option value="headOnly">算头不算尾</Select.Option>
                      <Select.Option value="tailOnly">算尾不算头</Select.Option>
                      <Select.Option value="neither">头尾都不算</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    label={
                      <span>
                        租出阈值
                        <span style={{ fontSize: '12px', color: '#999', marginLeft: '8px' }}>
                          例:盘扣发出80%时触发提醒
                        </span>
                      </span>
                    }
                  >
                    <InputNumber
                      value={settlementConfig.rentThreshold}
                      onChange={(value) => setSettlementConfig({ ...settlementConfig, rentThreshold: value })}
                      min={0}
                      max={100}
                      addonAfter="%"
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    label={
                      <span>
                        对账周期
                        <span style={{ fontSize: '12px', color: '#999', marginLeft: '8px' }}>
                          不足一个周期按照一个周期结算
                        </span>
                      </span>
                    }
                  >
                    <Select
                      value={settlementConfig.settlementCycle}
                      onChange={(value) => setSettlementConfig({ ...settlementConfig, settlementCycle: value })}
                      style={{ width: '100%' }}
                    >
                      <Select.Option value="monthly">按月</Select.Option>
                      <Select.Option value="weekly">按周</Select.Option>
                      <Select.Option value="daily">按日</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>

          {/* 信息列表分页tab */}
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems}
          />
        </Card>
      );
    }

    if (activeMenuKey === 'rental') {
      if (selectedRentalOrder) {
        return (
          <RentalOrderDetail
            order={selectedRentalOrder}
            onBack={() => setSelectedRentalOrder(null)}
          />
        );
      }
      return (
        <RentalOrderList
          onSelectOrder={(order) => setSelectedRentalOrder(order)}
          onBack={onBack}
        />
      );
    }

    if (activeMenuKey === 'return') {
      if (selectedReturnOrder) {
        return (
          <ReturnOrderDetail
            order={selectedReturnOrder}
            onBack={() => setSelectedReturnOrder(null)}
          />
        );
      }
      return (
        <ReturnOrderList
          onSelectOrder={(order) => setSelectedReturnOrder(order)}
          onBack={onBack}
        />
      );
    }

    if (activeMenuKey === 'compensation') {
      if (selectedCompensationOrder) {
        return (
          <CompensationOrderDetail
            order={selectedCompensationOrder}
            onBack={() => setSelectedCompensationOrder(null)}
          />
        );
      }
      return (
        <CompensationOrderList
          onSelectOrder={(order) => setSelectedCompensationOrder(order)}
          onBack={onBack}
        />
      );
    }

    if (activeMenuKey === 'materialStatement') {
      if (selectedMaterialStatement) {
        return (
          <MaterialStatementDetail
            statement={selectedMaterialStatement}
            onBack={() => setSelectedMaterialStatement(null)}
            onSaveDetail={(statementId, detailItems) => {
              setMaterialStatements((prev) =>
                prev.map((s) => (s.id === statementId ? { ...s, detailItems } : s))
              );
            }}
          />
        );
      }
      return (
        <MaterialStatementList
          statements={materialStatements}
          setStatements={setMaterialStatements}
          onSelectStatement={(stmt) => setSelectedMaterialStatement(stmt)}
          onBack={onBack}
        />
      );
    }

    // 其他菜单项占位
    return (
      <Card>
        <h2>{menuItems.find(item => item.key === activeMenuKey)?.label}</h2>
        <p>功能待开发...</p>
      </Card>
    );
  };

  return (
    <Layout style={{ minHeight: 'calc(100vh - 112px)', background: '#fff' }}>
      <Sider
        collapsible
        collapsed={sidebarCollapsed}
        onCollapse={setSidebarCollapsed}
        trigger={null}
        width={200}
        style={{
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
        }}
      >
        <div style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 'bold', fontSize: '14px' }}>
            {!sidebarCollapsed && '项目管理'}
          </span>
          <Button
            type="text"
            icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            style={{ padding: 0 }}
          />
        </div>
        <Menu
          mode="inline"
          selectedKeys={[activeMenuKey]}
          items={menuItems}
          onClick={({ key }) => setActiveMenuKey(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Content style={{ padding: '24px', background: '#fff' }}>
        {onBack && (
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={onBack}
            style={{ marginBottom: '16px' }}
          >
            返回
          </Button>
        )}
        {renderContent()}

        {/* 按照类别录入弹窗 */}
        <Modal
          title="按照类别录入"
          open={isCategoryModalVisible}
          onOk={handleCategoryModalOk}
          onCancel={handleCategoryModalCancel}
          okText="确认"
          cancelText="取消"
          width={800}
        >
          <div style={{ marginBottom: '16px' }}>
            <Checkbox
              checked={selectedCategories.length === materialCategories.length && materialCategories.length > 0}
              indeterminate={selectedCategories.length > 0 && selectedCategories.length < materialCategories.length}
              onChange={handleSelectAll}
            >
              全选
            </Checkbox>
          </div>
          <Table
            dataSource={materialCategories}
            rowKey="id"
            pagination={false}
            size="small"
            bordered
            scroll={{ y: 400 }}
            columns={[
              {
                title: '选择',
                key: 'select',
                width: 100,
                render: (_, record) => (
                  <Checkbox
                    checked={selectedCategories.includes(record.id)}
                    onChange={(e) => handleCategoryChange(record.id, e.target.checked)}
                  />
                ),
              },
              {
                title: '类别名称',
                dataIndex: 'name',
                key: 'name',
              },
            ]}
          />
        </Modal>

        {/* 修改计价标准弹窗 */}
        <Modal
          title="修改计价标准"
          open={isPricingModalVisible}
          onOk={handlePricingModalOk}
          onCancel={handlePricingModalCancel}
          okText="保存"
          cancelText="取消"
          width={1200}
        >
          <Table
            dataSource={pricingData}
            rowKey="id"
            pagination={false}
            size="small"
            bordered
            columns={[
              {
                title: '类别',
                dataIndex: 'category',
                key: 'category',
                width: 100,
              },
              {
                title: '品名',
                dataIndex: 'productName',
                key: 'productName',
                width: 120,
              },
              {
                title: '规格',
                dataIndex: 'specification',
                key: 'specification',
                width: 120,
              },
              {
                title: '计数单位',
                dataIndex: 'countUnit',
                key: 'countUnit',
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
                title: '计价单位1',
                dataIndex: 'pricingUnit1',
                key: 'pricingUnit1',
                width: 100,
              },
              {
                title: '换算比例1',
                dataIndex: 'conversionRatio1',
                key: 'conversionRatio1',
                width: 120,
                render: (value, record) => (
                  <InputNumber
                    value={value}
                    onChange={(val) => {
                      handlePricingDataChange(record.id, 'conversionRatio1', val);
                      // 同步更新日租金（绑定换算比例1）
                      const baseDailyRent = record.dailyRent / record.conversionRatio1;
                      handlePricingDataChange(record.id, 'dailyRent', baseDailyRent * val);
                    }}
                    min={0}
                    step={0.01}
                    style={{ width: '100%' }}
                  />
                ),
              },
              {
                title: '计价单位2',
                dataIndex: 'pricingUnit2',
                key: 'pricingUnit2',
                width: 100,
              },
              {
                title: '换算比例2',
                dataIndex: 'conversionRatio2',
                key: 'conversionRatio2',
                width: 120,
                render: (value, record) => (
                  <InputNumber
                    value={value}
                    onChange={(val) => handlePricingDataChange(record.id, 'conversionRatio2', val)}
                    min={0}
                    step={0.01}
                    style={{ width: '100%' }}
                  />
                ),
              },
              {
                title: '计价单位3',
                dataIndex: 'pricingUnit3',
                key: 'pricingUnit3',
                width: 100,
              },
              {
                title: '换算比例3',
                dataIndex: 'conversionRatio3',
                key: 'conversionRatio3',
                width: 120,
                render: (value, record) => (
                  <InputNumber
                    value={value}
                    onChange={(val) => handlePricingDataChange(record.id, 'conversionRatio3', val)}
                    min={0}
                    step={0.01}
                    style={{ width: '100%' }}
                  />
                ),
              },
              {
                title: '最后修改人',
                dataIndex: 'lastModifier',
                key: 'lastModifier',
                width: 100,
              },
              {
                title: '最后修改时间',
                dataIndex: 'lastModifyTime',
                key: 'lastModifyTime',
                width: 150,
              },
            ]}
          />
        </Modal>
      </Content>
    </Layout>
  );
};

export default RentalContract;
