import React, { useState } from 'react';
import { Table, Button, Modal, Input, message, Popconfirm, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const MaterialCategoryManagement = () => {
    const [categories, setCategories] = useState([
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
    ]);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [categoryName, setCategoryName] = useState('');

    const columns = [
        {
            title: '序号',
            dataIndex: 'index',
            key: 'index',
            width: 80,
            render: (_, __, index) => index + 1,
        },
        {
            title: '类别名称',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '操作',
            key: 'action',
            width: 200,
            render: (_, record) => (
                <Space>
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                    >
                        修改
                    </Button>
                    <Popconfirm
                        title="确定要删除这个类别吗？"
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
        setEditingCategory(null);
        setCategoryName('');
        setIsModalVisible(true);
    };

    const handleEdit = (record) => {
        setEditingCategory(record);
        setCategoryName(record.name);
        setIsModalVisible(true);
    };

    const handleDelete = (id) => {
        setCategories(categories.filter(cat => cat.id !== id));
        message.success('删除成功');
    };

    const handleModalOk = () => {
        if (!categoryName.trim()) {
            message.error('请输入类别名称');
            return;
        }

        if (editingCategory) {
            // 修改类别名称
            setCategories(categories.map(cat =>
                cat.id === editingCategory.id ? { ...cat, name: categoryName } : cat
            ));
            message.success('修改成功');
        } else {
            // 新增类别
            const newId = Math.max(...categories.map(c => c.id), 0) + 1;
            setCategories([...categories, { id: newId, name: categoryName }]);
            message.success('新增成功');
        }

        setIsModalVisible(false);
        setCategoryName('');
        setEditingCategory(null);
    };

    const handleModalCancel = () => {
        setIsModalVisible(false);
        setCategoryName('');
        setEditingCategory(null);
    };

    return (
        <div>
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0 }}>类别管理</h2>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAdd}
                >
                    新增类别
                </Button>
            </div>
            <Table
                columns={columns}
                dataSource={categories}
                rowKey="id"
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `共 ${total} 条`,
                }}
            />
            <Modal
                title={editingCategory ? '修改类别' : '新增类别'}
                open={isModalVisible}
                onOk={handleModalOk}
                onCancel={handleModalCancel}
                okText="确定"
                cancelText="取消"
            >
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px' }}>类别名称：</label>
                    <Input
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        placeholder="请输入类别名称"
                        onPressEnter={handleModalOk}
                    />
                </div>
            </Modal>
        </div>
    );
};

export default MaterialCategoryManagement;

