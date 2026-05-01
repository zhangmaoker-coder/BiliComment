// src/components/ScatterChart.tsx
import React from 'react';
import ReactECharts from 'echarts-for-react';
import  type { EChartsOption }  from 'echarts-for-react';
import { BILIBILI_ECHARTS_THEME } from '../utils/echartsTheme';

interface ScatterChartProps {
    title: string;
    data:{ conmmentLen: number; like_count: number;comment_id:string }[];
    onPointClick?: (commentId: string) => void;
}

export default function ScatterChart({ title, data,onPointClick }: ScatterChartProps) {
  if (data.length === 0) return <div>{title}: 暂无数据</div>;

  const option: EChartsOption = {
    title: { text: title, left: 'center' },
    tooltip: {
      formatter: (params: any) => {
        return `字数: ${params.value[0]}<br/>点赞: ${params.value[1]}`;
      }
    },
    xAxis: {
      type: 'value',
      name: '评论字数',
      min: 0,
      max: Math.max(...data.map(d => d.conmmentLen)) + 10
    },
    yAxis: {
      type: 'value',
      name: '点赞数',
      min: 0
    },
    series: [{
      type: 'scatter',
      symbolSize: (val: any) => {
        // 点大小可反映热度（可选）
        return Math.sqrt(val[1]) + 4;
      },
       data:data.map(d => [d.conmmentLen, d.like_count,d.comment_id]),
      itemStyle: { color: '#FB7299' }
    }],
    grid: {
      left: '10%',
      right: '5%',
      top: '15%',
      bottom: '20%'
    }
  };
const handleChartClick = (params: any) => {
  if (params.componentType === 'series' && onPointClick) {
    const dataIndex = params.dataIndex;
    onPointClick(data[dataIndex].comment_id); // 👈 传递 comment_id
  }
};
  return (
    <ReactECharts
      option={option}
      style={{ height: '400px' }}
      theme={BILIBILI_ECHARTS_THEME}
      onEvents={{ click: handleChartClick }}
    />
  );
}