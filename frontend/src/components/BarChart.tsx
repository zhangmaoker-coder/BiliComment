// src/components/BarChart.tsx
import React from 'react';
import ReactECharts from 'echarts-for-react';
import  type { EChartsOption }  from 'echarts-for-react';
import { BILIBILI_ECHARTS_THEME } from '../utils/echartsTheme';
interface BarChartProps {
  title: string;
  data: { name: string; value: number }[];
  xAxisName?: string;
  yAxisName?: string;
  onBarClick?: (name: string) => void; // 👈 新增点击回调
}

export default function BarChart({ title, data, xAxisName, yAxisName,onBarClick }: BarChartProps) {
  if (data.length === 0) return <div>{title}: 暂无数据</div>;

  const option: EChartsOption = {
    title: { text: title, left: 'center' },
    tooltip: {},
    xAxis: {
      type: 'category',
      name: xAxisName,
      data: data.map(d => d.name),
      axisLabel: { rotate: 30 }
    },
    yAxis: { type: 'value', name: yAxisName },
    series: [{
    type: 'bar',
     data:data.map((d, index) => ({
      value: d.value,
      itemStyle: {
        color: index % 2 === 0 ? '#FB7299' : '#00A1D6' // 粉蓝交替
      }
    }))
  }],
    grid: { 
      left: '0%',
    right: '5%',
    top: '30%',
    bottom: '0%' }
  };
    const handleChartClick = (params: any) => {
    if (params.componentType === 'series' && onBarClick) {
      onBarClick(params.name); // 传递省份名称
    }
  };
  return <ReactECharts option={option} style={{ height: '350px' }} theme={BILIBILI_ECHARTS_THEME} onEvents={{ click: handleChartClick }} />;
}