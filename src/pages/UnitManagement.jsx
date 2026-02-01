import React, { useState } from 'react';
import { Table, Card, message, Tag } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

const UnitManagement = () => {
  const [countingUnits] = useState([
    '根', '个', '件', '块', '片', '米', '吨', '公斤', '立方', '平米', '处', '套', '组', '条', '张', '卷', '包', '箱', '捆', '把',
  ]);

  const [pricingUnits] = useState([
    { unit: '元/个', isDefault: true },
    { unit: '元/根', isDefault: true },
    { unit: '元/吨', isDefault: true },
    { unit: '元/处', isDefault: true },
    { unit: '元/公斤', isDefault: true },
    { unit: '元/件', isDefault: true },
    { unit: '元/块', isDefault: true },
    { unit: '元/立方', isDefault: true },
    { unit: '元/米', isDefault: true },
    { unit: '元/片', isDefault: true },
    { unit: '元/平米', isDefault: true },
  ]);

  const countingColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '计数单位',
      dataIndex: 'unit',
      key: 'unit',
    },
  ];

  const pricingColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '计价单位',
      dataIndex: 'unit',
      key: 'unit',
    },
    {
      title: '状态',
      dataIndex: 'isDefault',
      key: 'isDefault',
      width: 100,
      render: (isDefault) => (
        isDefault ? <Tag color="blue">默认</Tag> : <Tag>自定义</Tag>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <InfoCircleOutlined style={{ color: '#1890ff' }} />
        <span style={{ color: '#666' }}>此页面为预设配置页面，暂不支持用户新增或修改</span>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <Card title="计数单位" bordered={false}>
          <Table
            columns={countingColumns}
            dataSource={countingUnits.map((unit, index) => ({ key: index, unit, index: index + 1 }))}
            rowKey="key"
            pagination={false}
          />
          <div style={{ marginTop: '16px', color: '#666', fontSize: '14px' }}>
            <div>说明：计数单位用于材料明细中的"每吨数量"字段，表示计数时的基本单位。</div>
          </div>
        </Card>
      </div>

      <div>
        <Card title="计价单位（默认提供）" bordered={false}>
          <Table
            columns={pricingColumns}
            dataSource={pricingUnits.map((item, index) => ({ key: index, ...item, index: index + 1 }))}
            rowKey="key"
            pagination={false}
          />
          <div style={{ marginTop: '16px', color: '#666', fontSize: '14px' }}>
            <div style={{ marginBottom: '8px' }}>说明：</div>
            <div>1. 计价单位用于材料明细、赔偿明细、杂费明细中的价格计算。</div>
            <div>2. 材料明细最多支持配置3个计价单位（计价单位1、计价单位2、计价单位3）。</div>
            <div>3. 换算比例表示计数单位与计价单位之间的映射关系。</div>
            <div>4. 例如：计数单位为"根"，计价单位1为"元/根"，换算比例1为1；计价单位2为"元/吨"，换算比例2为1000（表示1吨=1000根）。</div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default UnitManagement;

