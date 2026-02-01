// 全局基础数据存储
// 材料明细数据
export let materialDetails = [
  {
    id: 1,
    category: '钢管',
    name: '盘口横杆',
    specification: '48×3.5mm',
    quantityPerTon: 1000,
    countingUnit: '根',
    dailyRent: 0.5,
    pricingUnit1: '元/根',
    conversionRatio1: 1,
    pricingUnit2: '元/吨',
    conversionRatio2: 1000,
    pricingUnit3: '',
    conversionRatio3: null,
  },
];

// 赔偿明细数据
export let compensationDetails = [
  {
    id: 1,
    materialCategory: '盘口横杆',
    majorCategory: '机械类',
    compensationType: '丢损赔偿',
    price: 50,
    unit: '元/根',
  },
  {
    id: 2,
    materialCategory: '钢管',
    majorCategory: '机械类',
    compensationType: '丢损赔偿',
    price: 5000,
    unit: '元/吨',
  },
];

// 更新材料明细
export const updateMaterialDetails = (data) => {
  materialDetails = data;
};

// 更新赔偿明细
export const updateCompensationDetails = (data) => {
  compensationDetails = data;
};

// 获取材料明细
export const getMaterialDetails = () => {
  return materialDetails;
};

// 获取赔偿明细
export const getCompensationDetails = () => {
  return compensationDetails;
};

// 根据类别获取材料明细（用于租赁合同）
export const getMaterialsByCategory = () => {
  const categoryMap = {};
  materialDetails.forEach(material => {
    if (!categoryMap[material.category]) {
      categoryMap[material.category] = {
        id: material.category,
        categoryName: material.category,
        materials: [],
      };
    }
    categoryMap[material.category].materials.push(material);
  });
  
  // 转换为数组，并生成可变计价标准字符串
  return Object.values(categoryMap).map(cat => {
    const materials = cat.materials;
    // 生成计价标准字符串
    const pricingStandard = materials.map(m => {
      const parts = [];
      if (m.pricingUnit1 && m.conversionRatio1) {
        parts.push(`${m.pricingUnit1}:${m.conversionRatio1}`);
      }
      if (m.pricingUnit2 && m.conversionRatio2) {
        parts.push(`${m.pricingUnit2}:${m.conversionRatio2}`);
      }
      if (m.pricingUnit3 && m.conversionRatio3) {
        parts.push(`${m.pricingUnit3}:${m.conversionRatio3}`);
      }
      return `${m.name}(${parts.join(', ')})`;
    }).join('; ');
    
    return {
      id: cat.id,
      categoryName: cat.categoryName,
      pricingStandard: pricingStandard || '未设置',
      materials: materials,
    };
  });
};

// 杂费明细数据
export let miscellaneousFeeDetails = [
  {
    id: 1,
    materialCategory: '钢管',
    majorCategory: '装卸费',
    feeCategory: '装车费',
    price: 100,
    unit: '元/吨',
  },
  {
    id: 2,
    materialCategory: '扣件',
    majorCategory: '运输费',
    feeCategory: '运输费',
    price: 50,
    unit: '元/个',
  },
];

// 更新杂费明细
export const updateMiscellaneousFeeDetails = (data) => {
  miscellaneousFeeDetails = data;
};

// 获取杂费明细
export const getMiscellaneousFeeDetails = () => {
  return miscellaneousFeeDetails;
};


