import React, { useState } from 'react';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  ProjectOutlined,
  ShoppingOutlined,
  SettingOutlined,
  AppstoreOutlined,
  DollarOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import Dashboard from './pages/Dashboard';
import ProjectManagement from './pages/ProjectManagement';
import InventoryManagement from './pages/InventoryManagement';
import MaterialManagement from './pages/MaterialManagement';
import CompensationManagement from './pages/CompensationManagement';
import MiscellaneousFeeManagement from './pages/MiscellaneousFeeManagement';
import RentalContract from './pages/RentalContract';

const { Header, Sider, Content } = Layout;

const menuItems = [
  {
    key: 'dashboard',
    icon: <DashboardOutlined />,
    label: '数据大屏',
  },
  {
    key: 'project',
    icon: <ProjectOutlined />,
    label: '项目管理',
  },
  {
    key: 'inventory',
    icon: <ShoppingOutlined />,
    label: '进销存管理',
  },
  {
    key: 'basic-info',
    icon: <SettingOutlined />,
    label: '基础信息维护',
    children: [
      {
        key: 'material',
        icon: <AppstoreOutlined />,
        label: '材料管理',
      },
      {
        key: 'compensation',
        icon: <DollarOutlined />,
        label: '赔偿管理',
      },
      {
        key: 'miscellaneous',
        icon: <WalletOutlined />,
        label: '杂费管理',
      },
    ],
  },
];

export default function App() {
  const [selectedKey, setSelectedKey] = useState('material');
  const [collapsed, setCollapsed] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);

  const renderContent = () => {
    if (currentProject) {
      return <RentalContract project={currentProject} onBack={() => setCurrentProject(null)} />;
    }
    
    switch (selectedKey) {
      case 'dashboard':
        return <Dashboard />;
      case 'project':
        return <ProjectManagement onEnterContract={(project) => setCurrentProject(project)} />;
      case 'inventory':
        return <InventoryManagement />;
      case 'material':
        return <MaterialManagement />;
      case 'compensation':
        return <CompensationManagement />;
      case 'miscellaneous':
        return <MiscellaneousFeeManagement />;
      default:
        return <MaterialManagement />;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="light"
        width={200}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        <div
          style={{
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid #f0f0f0',
            fontWeight: 'bold',
            fontSize: '16px',
          }}
        >
          {!collapsed ? '赔偿管理系统' : '赔偿'}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={['basic-info']}
          items={menuItems}
          onClick={({ key }) => setSelectedKey(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'margin-left 0.2s' }}>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            position: 'sticky',
            top: 0,
            zIndex: 1,
          }}
        >
          <h1 style={{ margin: 0, lineHeight: '64px', fontSize: '20px', fontWeight: 'bold' }}>
            赔偿管理系统
          </h1>
        </Header>
        <Content
          style={{
            margin: '24px',
            padding: '0',
            background: '#fff',
            minHeight: 'calc(100vh - 112px)',
          }}
        >
          {renderContent()}
        </Content>
      </Layout>
    </Layout>
  );
}
