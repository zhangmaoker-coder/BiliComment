// MetricCard.tsx
import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
}

export default function MetricCard({ title, value }: MetricCardProps) {
  return (
    <div style={{
      backgroundColor: '#fff',
      borderRadius: '12px',
      padding: '20px',
      textAlign: 'center',
      boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
      border: '1px solid #eee', // 加细边框，更像 B站
    }}>
      <div style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>{title}</div>
      <div style={{ 
        fontSize: '26px', 
        fontWeight: 'bold', 
        color: '#333',
        // 如果是关键指标（如总评论数），可加主色
        // color: title.includes('总数') ? '#FB7299' : '#333'
      }}>
        {value}
      </div>
    </div>
  );
}