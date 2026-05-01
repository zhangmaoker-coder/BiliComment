// src/components/StackedBarChart.tsx
import React from 'react';
import ReactECharts from 'echarts-for-react';
import { BILIBILI_ECHARTS_THEME } from '../utils/echartsTheme';
// ✅ 新增：定义数据项结构
interface UserRegionItem {
  name: string;
  [key: string]: string | number; // 动态地区字段（如 "广东": 3）
}

interface StackedBarChartProps {
  title: string;
  data: UserRegionItem[]; // ✅ 明确类型
  regions: string[];
  onBarClick?: (userId: string) => void; // 👈 新增点击回调
}

export default function StackedBarChart({ title, data, regions , onBarClick }: StackedBarChartProps) {
  if (data.length === 0) {
    return (
      <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        暂无跨地区用户
      </div>
    );
  }

  // ✅ 修复：显式标注 item 类型
  const series = regions.map(region => ({
    name: region,
    type: 'bar',
    stack: 'total',
    data: data.map((item: UserRegionItem) => item[region] || 0),
  }));

  const option = {
    title: { text: title, left: 'center' },
    tooltip: { trigger: 'axis' },
    legend: { 
      data: regions,
      top: '10%'
    },
    xAxis: {
      type: 'category',
      name: '用户ID',
      data: data.map(item => item.name), // 这里 item 也会自动推断为 UserRegionItem
      axisLabel: { rotate: 30 }
    },
    yAxis: {
      type: 'value',
      name: '评论数'
    },
    series
  };
const handleChartClick = (params: any) => {
  if (params.componentType === 'series' && onBarClick) {
    // 堆叠图的 params.name 是 user_id
    onBarClick(params.name);
  }
};
  return <ReactECharts option={option} style={{ height: '400px' }}  theme={BILIBILI_ECHARTS_THEME}   onEvents={{ click: handleChartClick }}/>;
}