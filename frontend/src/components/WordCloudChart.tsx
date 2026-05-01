// src/components/WordCloudChart.tsx
import React from 'react';
import WordCloud from 'react-wordcloud';

// ✅ 修复：添加属性名 "data"
interface WordCloudChartProps {
  data: { name: string; value: number }[];
}

export default function WordCloudChart({ data }: WordCloudChartProps) {
  if (data.length === 0) return <div>暂无数据</div>;

  const callbacks = {
    getWordColor: () => '#333',
    getWordTooltip: (word: any) => `${word.text} (${word.value})`,
  };

  // ✅ 修复：fontSizes 类型匹配
  const options = {
    rotations: 2,
    rotationAngles: [-90, 0],
    fontSizes: [16, 64] as [number, number],
  };

  return (
    <div style={{ height: '300px', width: '100%' }}>
      <WordCloud
        words={data.map(d => ({ text: d.name, value: d.value }))}
        options={options}
        callbacks={callbacks}
      />
    </div>
  );
}