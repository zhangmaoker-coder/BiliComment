// src/components/TableChart.tsx
import React from 'react';

interface TableChartProps {
  title: string;
  headers: string[];
  rows: any[][];
  onRowClick?: (rowData: any[]) => void; // 👈 新增点击回调
}

export default function TableChart({ title, headers, rows,onRowClick }: TableChartProps) {
  return (
    <div>
      <h3 style={{ textAlign: 'center', marginBottom: '12px' }}>{title}</h3>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '14px'
      }}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} style={{ border: '1px solid #ddd', padding: '8px', backgroundColor: '#f1f3f5' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr 
              key={i}
              onClick={() => onRowClick && onRowClick(row)} // 👈 绑定点击
              style={{ 
                cursor: onRowClick ? 'pointer' : 'default',
                backgroundColor: onRowClick ? 'rgba(251, 114, 153, 0.05)' : 'transparent' // 悬停反馈
              }}
            >
              {row.map((cell: any, j: number) => (
                <td key={j} style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}