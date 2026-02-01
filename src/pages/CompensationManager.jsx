import { useState } from 'react';
import { Button, Input, Table, Drawer, Card, Upload } from '@/components/ui';

export default function CompensationManager() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [categories, setCategories] = useState([
    { id: 1, name: '机械类', type: '丢损' },
    { id: 2, name: '模板类', type: '材料' },
  ]);
  const [details, setDetails] = useState([
    { id: 1, name: '钢管48', unit: '米', price: 20, type: '丢失' },
    { id: 2, name: '木方', unit: '米', price: 15, type: '损坏' },
  ]);
  const [newCategory, setNewCategory] = useState({ name: '', type: '' });
  const [isAddingDetail, setIsAddingDetail] = useState(false);
  const [newDetail, setNewDetail] = useState({ name: '', unit: '', price: '', type: '' });

  const handleAddCategory = () => {
    if (newCategory.name && newCategory.type) {
      const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
      setCategories([...categories, { id: newId, ...newCategory }]);
      setNewCategory({ name: '', type: '' });
      setIsDrawerOpen(false);
    }
  };

  const handleAddDetail = () => {
    if (newDetail.name && newDetail.unit && newDetail.price && newDetail.type) {
      const newId = details.length > 0 ? Math.max(...details.map(d => d.id)) + 1 : 1;
      setDetails([...details, { id: newId, ...newDetail }]);
      setNewDetail({ name: '', unit: '', price: '', type: '' });
      setIsAddingDetail(false);
    }
  };

  const handleUpload = (file) => {
    console.log('上传文件:', file.name);
    alert(`文件 ${file.name} 已选择，实际项目中可以在这里处理 Excel 导入`);
  };

  return (
    <div className="p-6 grid grid-cols-12 gap-4">
      {/* 左侧分类管理 */}
      <Card className="col-span-4 p-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold">赔偿大类</h2>
          <Button onClick={() => setIsDrawerOpen(true)}>+ 新增大类</Button>
        </div>
        <Table
          data={categories}
          columns={[
            { header: '名称', accessor: 'name' },
            { header: '类型', accessor: 'type' },
            {
              header: '操作',
              cell: row => (
                <Button
                  variant={selectedCategory?.id === row.id ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(row)}
                >
                  选择
                </Button>
              ),
            },
          ]}
        />
      </Card>

      {/* 右侧明细表格 */}
      <Card className="col-span-8 p-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold">
            {selectedCategory ? `${selectedCategory.name} - 赔偿明细` : '请选择赔偿大类'}
          </h2>
          {selectedCategory && (
            <div className="flex gap-2">
              <Button onClick={() => setIsAddingDetail(true)}>+ 新增赔偿项</Button>
              <Upload accept=".xlsx,.xls" label="批量导入Excel" onChange={handleUpload} />
            </div>
          )}
        </div>

        <Table
          data={selectedCategory ? details : []}
          columns={[
            {
              header: '材料名称',
              accessor: 'name',
              cell: (row, i) => (
                editingRow === i ? <Input defaultValue={row.name} /> : row.name
              ),
            },
            {
              header: '单位',
              accessor: 'unit',
              cell: (row, i) => (
                editingRow === i ? <Input defaultValue={row.unit} /> : row.unit
              ),
            },
            {
              header: '单价',
              accessor: 'price',
              cell: (row, i) => (
                editingRow === i ? <Input defaultValue={row.price} /> : `${row.price} 元`
              ),
            },
            {
              header: '类型',
              accessor: 'type',
              cell: (row, i) => (
                editingRow === i ? <Input defaultValue={row.type} /> : row.type
              ),
            },
            {
              header: '操作',
              cell: (row, i) => (
                <div className="flex gap-2">
                  {editingRow === i ? (
                    <Button onClick={() => setEditingRow(null)}>保存</Button>
                  ) : (
                    <Button variant="outline" onClick={() => setEditingRow(i)}>编辑</Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* 新增大类抽屉 */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <div className="p-6 space-y-4">
          <h3 className="text-lg font-bold mb-2">新增赔偿大类</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">大类名称</label>
              <Input 
                placeholder="请输入大类名称" 
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
              <Input 
                placeholder="例如：丢损/材料" 
                value={newCategory.type}
                onChange={(e) => setNewCategory({ ...newCategory, type: e.target.value })}
              />
            </div>
          </div>
          <div className="flex gap-2 pt-4">
            <Button onClick={handleAddCategory}>保存</Button>
            <Button variant="outline" onClick={() => setIsDrawerOpen(false)}>取消</Button>
          </div>
        </div>
      </Drawer>

      {/* 新增赔偿项抽屉 */}
      <Drawer open={isAddingDetail} onOpenChange={setIsAddingDetail}>
        <div className="p-6 space-y-4">
          <h3 className="text-lg font-bold mb-2">新增赔偿项</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">材料名称</label>
              <Input 
                placeholder="请输入材料名称" 
                value={newDetail.name}
                onChange={(e) => setNewDetail({ ...newDetail, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">单位</label>
              <Input 
                placeholder="例如：米/个/套" 
                value={newDetail.unit}
                onChange={(e) => setNewDetail({ ...newDetail, unit: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">单价（元）</label>
              <Input 
                placeholder="请输入单价" 
                type="number"
                value={newDetail.price}
                onChange={(e) => setNewDetail({ ...newDetail, price: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
              <Input 
                placeholder="例如：丢失/损坏" 
                value={newDetail.type}
                onChange={(e) => setNewDetail({ ...newDetail, type: e.target.value })}
              />
            </div>
          </div>
          <div className="flex gap-2 pt-4">
            <Button onClick={handleAddDetail}>保存</Button>
            <Button variant="outline" onClick={() => setIsAddingDetail(false)}>取消</Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}

