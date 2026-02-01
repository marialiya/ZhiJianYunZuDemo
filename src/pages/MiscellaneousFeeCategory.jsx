import React, { useState } from 'react';
import { Table, Button, Modal, Input, Select, message, Popconfirm, Space, Divider } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const MiscellaneousFeeCategory = () => {
    // 杂费大类
    const [majorCategories, setMajorCategories] = useState([
        { id: 1, name: '装卸费' },
    ]);

    // 杂费类别
    const [feeCategories, setFeeCategories] = useState([
        { id: 1, majorCategoryId: 1, name: '装车费' },
        { id: 2, majorCategoryId: 1, name: '卸车费' },
    ]);

    const [isMajorModalVisible, setIsMajorModalVisible] = useState(false);
    const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
    const [editingMajorCategory, setEditingMajorCategory] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);
    const [majorCategoryName, setMajorCategoryName] = useState('');
    const [categoryFormData, setCategoryFormData] = useState({
        majorCategoryId: null,
        name: '',
    });

    const majorColumns = [
        {
            title: '序号',
            dataIndex: 'index',
            key: 'index',
            width: 80,
            render: (_, __, index) => index + 1,
        },
        {
            title: '杂费大类',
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
                        onClick={() => handleEditMajorCategory(record)}
                    >
                        修改
                    </Button>
                    <Popconfirm
                        title="确定要删除这个大类吗？"
                        onConfirm={() => handleDeleteMajorCategory(record.id)}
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

    const categoryColumns = [
        {
            title: '序号',
            dataIndex: 'index',
            key: 'index',
            width: 80,
            render: (_, __, index) => index + 1,
        },
        {
            title: '杂费大类',
            dataIndex: 'majorCategoryName',
            key: 'majorCategoryName',
            render: (_, record) => {
                const majorCategory = majorCategories.find(c => c.id === record.majorCategoryId);
                return majorCategory?.name || '-';
            },
        },
        {
            title: '杂费类别',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '操作',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <Space>
                    <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEditCategory(record)}
                    >
                        修改
                    </Button>
                    <Popconfirm
                        title="确定要删除这个类别吗？"
                        onConfirm={() => handleDeleteCategory(record.id)}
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

    // 杂费大类相关操作
    const handleAddMajorCategory = () => {
        setEditingMajorCategory(null);
        setMajorCategoryName('');
        setIsMajorModalVisible(true);
    };

    const handleEditMajorCategory = (record) => {
        setEditingMajorCategory(record);
        setMajorCategoryName(record.name);
        setIsMajorModalVisible(true);
    };

    const handleDeleteMajorCategory = (id) => {
        setMajorCategories(majorCategories.filter(cat => cat.id !== id));
        setFeeCategories(feeCategories.filter(cat => cat.majorCategoryId !== id));
        message.success('删除成功');
    };

    const handleMajorModalOk = () => {
        if (!majorCategoryName.trim()) {
            message.error('请输入大类名称');
            return;
        }

        if (editingMajorCategory) {
            setMajorCategories(majorCategories.map(cat =>
                cat.id === editingMajorCategory.id ? { ...cat, name: majorCategoryName } : cat
            ));
            message.success('修改成功');
        } else {
            const newId = Math.max(...majorCategories.map(c => c.id), 0) + 1;
            setMajorCategories([...majorCategories, { id: newId, name: majorCategoryName }]);
            message.success('新增成功');
        }

        setIsMajorModalVisible(false);
        setMajorCategoryName('');
        setEditingMajorCategory(null);
    };

    // 杂费类别相关操作
    const handleAddCategory = () => {
        setEditingCategory(null);
        setCategoryFormData({
            majorCategoryId: null,
            name: '',
        });
        setIsCategoryModalVisible(true);
    };

    const handleEditCategory = (record) => {
        setEditingCategory(record);
        setCategoryFormData(record);
        setIsCategoryModalVisible(true);
    };

    const handleDeleteCategory = (id) => {
        setFeeCategories(feeCategories.filter(cat => cat.id !== id));
        message.success('删除成功');
    };

    const handleCategoryModalOk = () => {
        if (!categoryFormData.name || !categoryFormData.majorCategoryId) {
            message.error('请填写类别名称并选择大类');
            return;
        }

        if (editingCategory) {
            setFeeCategories(feeCategories.map(cat =>
                cat.id === editingCategory.id ? { ...categoryFormData, id: editingCategory.id } : cat
            ));
            message.success('修改成功');
        } else {
            const newId = Math.max(...feeCategories.map(c => c.id), 0) + 1;
            setFeeCategories([...feeCategories, { ...categoryFormData, id: newId }]);
            message.success('新增成功');
        }

        setIsCategoryModalVisible(false);
    };

    // 显示所有杂费类别
    const filteredCategories = feeCategories.map(cat => ({
        ...cat,
        majorCategoryName: majorCategories.find(c => c.id === cat.majorCategoryId)?.name || '-',
    }));

    return (
        <div>
            <h2 style={{ marginBottom: '24px' }}>杂费类别</h2>

            {/* 杂费大类维护 */}
            <div style={{ marginBottom: '32px' }}>
                <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0 }}>杂费大类</h3>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleAddMajorCategory}
                    >
                        新增大类
                    </Button>
                </div>
                <Table
                    columns={majorColumns}
                    dataSource={majorCategories}
                    rowKey="id"
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `共 ${total} 条`,
                    }}
                />
            </div>

            <Divider />

            {/* 杂费类别维护 */}
            <div>
                <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0 }}>杂费类别</h3>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleAddCategory}
                    >
                        新增杂费类别
                    </Button>
                </div>
                <Table
                    columns={categoryColumns}
                    dataSource={filteredCategories}
                    rowKey="id"
                    pagination={{
                        pageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `共 ${total} 条`,
                    }}
                />
            </div>

            {/* 杂费大类模态框 */}
            <Modal
                title={editingMajorCategory ? '修改大类' : '新增大类'}
                open={isMajorModalVisible}
                onOk={handleMajorModalOk}
                onCancel={() => {
                    setIsMajorModalVisible(false);
                    setMajorCategoryName('');
                    setEditingMajorCategory(null);
                }}
                okText="确定"
                cancelText="取消"
            >
                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px' }}>大类名称：</label>
                    <Input
                        value={majorCategoryName}
                        onChange={(e) => setMajorCategoryName(e.target.value)}
                        placeholder="请输入大类名称"
                        onPressEnter={handleMajorModalOk}
                    />
                </div>
            </Modal>

            {/* 杂费类别模态框 */}
            <Modal
                title={editingCategory ? '修改类别' : '新增类别'}
                open={isCategoryModalVisible}
                onOk={handleCategoryModalOk}
                onCancel={() => {
                    setIsCategoryModalVisible(false);
                    setCategoryFormData({ majorCategoryId: null, name: '' });
                    setEditingCategory(null);
                }}
                okText="确定"
                cancelText="取消"
            >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px' }}>杂费大类 <span style={{ color: 'red' }}>*</span>：</label>
                        <Select
                            style={{ width: '100%' }}
                            value={categoryFormData.majorCategoryId}
                            onChange={(value) => {
                                setCategoryFormData({ ...categoryFormData, majorCategoryId: value });
                            }}
                            placeholder="请选择杂费大类"
                        >
                            {majorCategories.map(cat => (
                                <Select.Option key={cat.id} value={cat.id}>{cat.name}</Select.Option>
                            ))}
                        </Select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px' }}>杂费类别 <span style={{ color: 'red' }}>*</span>：</label>
                        <Input
                            value={categoryFormData.name}
                            onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                            placeholder="请输入杂费类别"
                        />
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default MiscellaneousFeeCategory;

