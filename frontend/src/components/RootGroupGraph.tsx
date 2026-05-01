// src/pages/components/RootGroupGraph.tsx
import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

interface GraphNode {
  id: string;
  name: string;
  symbolSize: number;
  value: number;
}

interface GraphLink {
  source: string;
  target: string;
  value: number;
}

interface RootGroupGraphProps {
  rootcontent: string;
  nodes: GraphNode[];
  links: GraphLink[];
  onNodeClick?: (userId: string) => void;
}
const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', 
  '#FFBE0B', '#FB5607', '#8338EC', 
  '#3A86FF', '#FF006E', '#8AC926'
];
export default function RootGroupGraph({ rootcontent, nodes, links,onNodeClick }: RootGroupGraphProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current || nodes.length === 0) return;

    const chart = echarts.init(chartRef.current);
    
    const option = {
      title: {
        text: '用户互动关系图',
        left: 'center',
        textStyle: { fontSize: 16 }
      },
      tooltip: {},
      series: [{
        type: 'graph',
        layout: 'force', // 力引导布局
        force: {
          repulsion: 200,
          gravity: 0.1,
          edgeLength: 100,
          friction: 0.6      // 摩擦力（影响动画平滑度）
        },
        data: nodes,
        links: links,
    itemStyle: {
      color: (params: any) => {
        const value = params.data.value; // 总互动次数
        // 使用 HSL 色彩空间，从蓝色到红色渐变
        const hue = 240 - (value / 20) * 180; // 假设最大值为20
        return `hsl(${Math.max(0, hue)}, 70%, 60%)`;
      }
    },


        roam: true,
        label: {
          show: true,
          position: 'right',
          formatter: '{b}'
        },
lineStyle: {
  color: (params: any) => {
    // 获取源节点颜色
    const sourceNode = nodes.find(n => n.id === params.data.source);
    const baseColor = sourceNode ? 
      (COLORS[nodes.findIndex(n => n.id === sourceNode.id) % COLORS.length]) 
      : '#aaa';
    return baseColor + '80'; // 添加透明度（80 = 50%）
  },
  curveness: 0.2,
  width: 2
},
        emphasis: {
          focus: 'adjacency',      lineStyle: {
        width: 4          // 高亮时线条变粗
      }
        },
    edgeSymbol: ['none', 'arrow'], // 起点无箭头，终点有箭头
    edgeSymbolSize: [0, 8] 
      }]
    };

    chart.setOption(option);
    if (onNodeClick) {
      chart.on('click', (params: any) => {
        if (params.dataType === 'node') {
          onNodeClick(params.data.id); // 传递 userId
        }
      });
    }
    // 响应式
    const resizeHandler = () => chart.resize();
    window.addEventListener('resize', resizeHandler);
    
    return () => {
      window.removeEventListener('resize', resizeHandler);
      chart.dispose();
    };
  }, [nodes, links, onNodeClick]);

  return (
    <div>
      {/* 主题内容 */}
      <div style={{ 
        padding: '12px 0', 
        backgroundColor: '#f8f9fa', 
        borderRadius: '8px',
        marginBottom: '16px',
        fontSize: '14px'
      }}>
        <strong>讨论主题：</strong>
        {rootcontent || '无内容'}
      </div>
      
      {/* 图表容器 */}
      <div 
        ref={chartRef} 
        style={{ width: '100%', height: '800px' }}
      />
    </div>
  );
}