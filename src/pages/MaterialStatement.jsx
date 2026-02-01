import React, { useState } from 'react';
import {
  Card,
  Button,
  Table,
  Modal,
  Input,
  Form,
  Select,
  DatePicker,
  message,
  Space,
  Popconfirm,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  DownloadOutlined,
  SaveOutlined,
  PrinterOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

// 对账方式
const RECONCILE_TYPE_CYCLE = 'cycle';
const RECONCILE_TYPE_DATE = 'date';

// 对账周期选项（可选时段）
const CYCLE_OPTIONS = [
  { label: '1个月', value: '1个月' },
  { label: '2个月', value: '2个月' },
  { label: '3个月', value: '3个月' },
  { label: '6个月', value: '6个月' },
  { label: '12个月', value: '12个月' },
];

// 导出物料对账单详情为 CSV
const exportDetailToCsv = (statementName, detailItems) => {
  const headers = ['序号', '日期', '单据类型', '单据编号', '品名', '规格', '计租数量', '计数数量（根数或个数）'];
  const rows = (detailItems || []).map((row, i) => [
    i + 1,
    row.date || '',
    row.docType || '',
    row.docNo || '',
    row.productName || '',
    row.specification || '',
    row.rentQuantity ?? '',
    `${row.countQuantity ?? ''} ${row.countUnit || '根'}`,
  ]);
  const csvContent = [
    headers.join(','),
    ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')),
  ].join('\n');
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${statementName || '物料对账单'}-${dayjs().format('YYYYMMDDHHmm')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// 物料对账单列表页面
export const MaterialStatementList = ({ statements = [], setStatements, onSelectStatement, onBack }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const setStatementsSafe = setStatements || (() => {});

  const handleNew = () => {
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleDownload = (record) => {
    exportDetailToCsv(record.name, record.detailItems);
    message.success(`已下载「${record.name}」`);
  };

  const handleDelete = (record) => {
    setStatementsSafe(statements.filter((s) => s.id !== record.id));
    message.success('删除成功');
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const newStatement = {
        id: Math.max(0, ...statements.map((s) => s.id)) + 1,
        name: values.docName,
        createDate: dayjs().format('YYYY-MM-DD'),
        manager: '当前用户',
        reconcileType: values.reconcileType,
        reconcileCycle: values.reconcileCycle,
        dateRange: values.dateRange,
        detailItems: [],
      };
      setStatementsSafe([...statements, newStatement]);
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
      title: '对账单名称',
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
      width: 180,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<DownloadOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              handleDownload(record);
            }}
          >
            下载
          </Button>
          <Popconfirm
            title="确定要删除这个对账单吗？"
            onConfirm={() => handleDelete(record)}
            okText="确定"
            cancelText="取消"
            onCancel={(e) => e?.stopPropagation?.()}
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={(e) => e.stopPropagation()}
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
      {/* 顶部通栏：标题 + 新建 */}
      <div
        style={{
          marginBottom: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h2 style={{ margin: 0 }}>物料对账单</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleNew}>
          新建
        </Button>
      </div>

      {/* 对账单列表 */}
      <Table
        columns={columns}
        dataSource={statements}
        rowKey="id"
        onRow={(record) => ({
          onClick: () => onSelectStatement && onSelectStatement(record),
          style: { cursor: 'pointer' },
        })}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />

      {/* 新建对账单弹窗 */}
      <Modal
        title="新建对账单"
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText="确认"
        cancelText="取消"
        width={520}
      >
        <Form form={form} layout="vertical" initialValues={{ reconcileCycle: '3个月', reconcileCycleInput: '3个月' }}>
          <Form.Item
            label="单据名称"
            name="docName"
            rules={[{ required: true, message: '请输入单据名称' }]}
          >
            <Input placeholder="请输入单据名称" />
          </Form.Item>
          <Form.Item
            label="对账方式"
            name="reconcileType"
            rules={[{ required: true, message: '请选择对账方式' }]}
          >
            <Select placeholder="请选择对账方式">
              <Select.Option value={RECONCILE_TYPE_CYCLE}>周期对账</Select.Option>
              <Select.Option value={RECONCILE_TYPE_DATE}>任选日期</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item noStyle shouldUpdate={(prev, curr) => prev.reconcileType !== curr.reconcileType}>
            {({ getFieldValue }) =>
              getFieldValue('reconcileType') === RECONCILE_TYPE_CYCLE ? (
                <>
                  <Form.Item label="对账周期" name="reconcileCycleInput">
                    <Input placeholder="3个月" style={{ color: '#000' }} />
                  </Form.Item>
                  <Form.Item
                    label="请选择对账周期（可选时段）"
                    name="reconcileCycle"
                    rules={[{ required: true, message: '请选择对账周期' }]}
                  >
                    <Select placeholder="请选择对账周期" options={CYCLE_OPTIONS} />
                  </Form.Item>
                </>
              ) : getFieldValue('reconcileType') === RECONCILE_TYPE_DATE ? (
                <Form.Item
                  label="开始日期 / 结束日期"
                  name="dateRange"
                  rules={[{ required: true, message: '请选择开始日期和结束日期' }]}
                >
                  <RangePicker style={{ width: '100%' }} />
                </Form.Item>
              ) : null
            }
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

// 物料对账单详情页面
export const MaterialStatementDetail = ({ statement, onBack, onSaveDetail }) => {
  const initialItems = statement?.detailItems ?? [];
  const [detailItems, setDetailItems] = useState(
    initialItems.length
      ? initialItems.map((item) => ({ ...item, id: item.id ?? Math.random() }))
      : []
  );

  const handleSave = () => {
    if (typeof onSaveDetail === 'function' && statement?.id) {
      onSaveDetail(statement.id, detailItems);
    }
    message.success('保存成功');
  };

  const handlePrint = () => {
    message.info('打印功能待实现');
  };

  const handleDownload = () => {
    exportDetailToCsv(statement?.name, detailItems);
    message.success('已下载');
  };

  const detailColumns = [
    {
      title: '序号',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: '单据类型',
      dataIndex: 'docType',
      key: 'docType',
      width: 100,
    },
    {
      title: '单据编号',
      dataIndex: 'docNo',
      key: 'docNo',
      width: 140,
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
      title: '计租数量',
      dataIndex: 'rentQuantity',
      key: 'rentQuantity',
      width: 100,
    },
    {
      title: '计数数量（根数或个数）',
      key: 'countQuantity',
      width: 160,
      render: (_, record) => `${record.countQuantity} ${record.countUnit || '根'}`,
    },
  ];

  return (
    <Card>
      {/* 顶部通栏：标题「对账单名称」+ 保存、打印、× 返回 */}
      <div
        style={{
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h2 style={{ margin: 0 }}>{statement?.name || '对账单名称'}</h2>
        <Space>
          <Button icon={<SaveOutlined />} onClick={handleSave}>
            保存
          </Button>
          <Button icon={<DownloadOutlined />} onClick={handleDownload}>
            下载
          </Button>
          <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>
            打印
          </Button>
          <Button icon={<CloseOutlined />} onClick={onBack}>
            返回
          </Button>
        </Space>
      </div>

      {/* 物料对账单信息 */}
      <Card title="物料对账单信息" style={{ marginBottom: '24px' }}>
        <Table
          columns={detailColumns}
          dataSource={detailItems}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>
    </Card>
  );
};

export default MaterialStatementList;
