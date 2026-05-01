// src/components/LineChart.tsx
import React from 'react';
import ReactECharts from 'echarts-for-react';
import  type { EChartsOption }  from 'echarts-for-react';
import { BILIBILI_ECHARTS_THEME } from '../utils/echartsTheme';

interface LineChartProps {
  title: string;
   data:{ name: string; value: number }[];
  xAxisName?: string;
  yAxisName?: string;
}

export default function LineChart({ title, data, xAxisName, yAxisName }: LineChartProps) {
  if (data.length === 0) return <div>{title}: 暂无数据</div>;

  const option: EChartsOption = {
    title: { text: title, left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      name: xAxisName,
       data:data.map(d => d.name),
      axisLabel: { rotate: 45 }
    },
    yAxis: { type: 'value', name: yAxisName },
    series: [{
      type: 'line',
       data: data.map(d => d.value),
      smooth: true,
      lineStyle: { width: 3 },
      itemStyle: { color: '#FB7299' }
    }],
    grid: {
      left: '8%',
      right: '5%',
      top: '15%',
      bottom: '30%'
    }
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: '400px' }}
      theme={BILIBILI_ECHARTS_THEME}
    />
  );
}