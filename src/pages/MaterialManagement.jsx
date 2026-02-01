import React, { useState } from 'react';
import { Tabs } from 'antd';
import MaterialCategoryManagement from './MaterialCategoryManagement';
import MaterialDetails from './MaterialDetails';

const MaterialManagement = () => {
  const [activeTab, setActiveTab] = useState('category');

  const items = [
    {
      key: 'category',
      label: '类别管理',
      children: <MaterialCategoryManagement />,
    },
    {
      key: 'details',
      label: '材料明细',
      children: <MaterialDetails />,
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={items}
        type="card"
      />
    </div>
  );
};

export default MaterialManagement;

