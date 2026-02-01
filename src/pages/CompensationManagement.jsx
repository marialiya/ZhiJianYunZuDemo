import React, { useState } from 'react';
import { Tabs } from 'antd';
import CompensationCategory from './CompensationCategory';
import CompensationDetails from './CompensationDetails';

const CompensationManagement = () => {
  const [activeTab, setActiveTab] = useState('category');

  const items = [
    {
      key: 'category',
      label: '赔偿类别',
      children: <CompensationCategory />,
    },
    {
      key: 'details',
      label: '赔偿明细',
      children: <CompensationDetails />,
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

export default CompensationManagement;

