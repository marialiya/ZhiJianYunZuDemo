import React, { useState } from 'react';
import { Tabs } from 'antd';
import MiscellaneousFeeCategory from './MiscellaneousFeeCategory';
import MiscellaneousFeeDetails from './MiscellaneousFeeDetails';

const MiscellaneousFeeManagement = () => {
  const [activeTab, setActiveTab] = useState('category');

  const items = [
    {
      key: 'category',
      label: '杂费类别',
      children: <MiscellaneousFeeCategory />,
    },
    {
      key: 'details',
      label: '杂费明细',
      children: <MiscellaneousFeeDetails />,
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

export default MiscellaneousFeeManagement;

