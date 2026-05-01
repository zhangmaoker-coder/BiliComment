// src/components/RadialTreeChart.tsx
import React from 'react';
import  { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface RadialTreeChartProps {
  title: string;
  data: {
    rootId: string;
    rootContent: string;
    replyCount: number;
  }[];
}

export default function RadialTreeChart({ title, data }: RadialTreeChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current || data.length === 0) return;

    const chart = echarts.init(chartRef.current);
    
    // 构建树形数据
    const treeData = [{
      name: '',
      children: data.map(item => ({
        name: `#${item.rootId.substring(0, 8)}...`,
        value: item.replyCount,
        tooltip: `${item.rootContent.substring(0, 50)}...`
      }))
    }];

    const option = {
      title: {
        text: title,
        left: 'center',
        textStyle: { fontSize: 16 }
      },
      tooltip: {
        formatter: (params: any) => {
          if (params.data.tooltip) {
            return `
              <strong>${params.name}</strong><br/>
              被回复数: ${params.value}<br/>
              内容: ${params.data.tooltip}
            `;
          }
          return params.name;
        }
      },
      series: [{
        type: 'tree',
        data: treeData,
        layout: 'radial', // 辐射状布局
        symbolSize: (value: number) => Math.max(10, value * 3), // 节点大小
        initialTreeDepth: 1, // 只展开第一层
        label: {
          position: 'bottom',
          align: 'center',
          fontSize: 12
        },
        itemStyle: {
          color: '#FB7299'
        },
        lineStyle: {
          color: '#00A1D6',
          width: 2
        }
      }]
    };

    chart.setOption(option);

    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);
    
    return () => {
      window.removeEventListener('resize', resizeHandler);
      chart.dispose();
    };
  }, [data]);

  return (
    <div style={{ height: '400px' }} ref={chartRef} />
  );
}