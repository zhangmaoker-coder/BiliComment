// src/components/PieChart.tsx
import React from 'react';
import ReactECharts from 'echarts-for-react';
import { BILIBILI_ECHARTS_THEME } from '../utils/echartsTheme';
interface PieChartProps {
  title: string;
  data: { name: string; value: number }[];
}

export default function PieChart({ title, data }: PieChartProps) {
  if (data.length === 0) return <div>{title}: 暂无数据</div>;

  const option = {
    title: { text: title, left: 'center' },
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: '60%',
      data: data,
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
    }],
    grid: { 
      left: '0%',
    right: '5%',
    top: '30%',
    bottom: '0%' }
  };

  return <ReactECharts option={option} style={{ height: '300px' }} theme={BILIBILI_ECHARTS_THEME} />;
}