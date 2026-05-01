// src/components/TopicAnalysisModal.tsx
import React from 'react';
import ReactMarkdown from 'react-markdown';
// 如果需要表格支持，取消下面注释
// import remarkGfm from 'remark-gfm';

interface TopicAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: string;
  loading: boolean;
}

export default function TopicAnalysisModal({ 
  isOpen, 
  onClose, 
  analysis, 
  loading 
}: TopicAnalysisModalProps) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000
    }} onClick={onClose}>
      
      <div style={{
        backgroundColor: '#fff',
        width: '90%',
        maxWidth: '800px',
        maxHeight: '80vh',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        display: 'flex',
        flexDirection: 'column'
      }} onClick={e => e.stopPropagation()}>
        
        <div style={{
          padding: '16px 24px',
          backgroundColor: '#FB7299',
          color: 'white',
          fontWeight: 'bold'
        }}>
          🤖 主题讨论分析结果
        </div>

        <div style={{ 
          padding: '24px', 
          overflow: 'auto',
          flex: 1,
          lineHeight: 1.6,
          fontSize: '16px'
        }}>
          {loading ? (
            <p>AI 正在分析中，请稍候...</p>
          ) : analysis ? (
            // 👇 关键：用 ReactMarkdown 替代直接显示字符串
            <ReactMarkdown
              // 如果需要表格支持，取消下一行注释
              // remarkPlugins={[remarkGfm]}
            >
              {analysis}
            </ReactMarkdown>
          ) : (
            <p>暂无分析结果</p>
          )}
        </div>

        <div style={{ padding: '16px', textAlign: 'right' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 24px',
              backgroundColor: '#666',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}