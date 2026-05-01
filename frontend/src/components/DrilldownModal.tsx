// src/components/DrilldownModal.tsx
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface DrilldownModalProps {
  isOpen: boolean;
  onClose: () => void;
  filter: Record<string, any>;
  title: string;
}

const COLUMNS = [
  'comment_id', 'conmment', "rootcontent", 'time_ym', 'time_h',
  'ip_location', 'nickname', 'sex'
];

const getColumnWidth = (colName: string) => {
  if (colName === 'conmment') {
    return '30%';
  } else if (['comment_id', 'user_id', 'time_ym', 'time_h'].includes(colName)) {
    return '10%';
  } else {
    return '8%';
  }
};

export default function DrilldownModal({ isOpen, onClose, filter, title }: DrilldownModalProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // ===== AI 分析相关状态 =====
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setLoading(true);
    fetch('http://localhost:5000/api/drilldown', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filter })
    })
      .then(res => res.json())
      .then(result => {
        setData(result.data || []);
      })
      .catch(err => {
        console.error('Drilldown failed:', err);
        alert('加载数据失败');
      })
      .finally(() => setLoading(false));
  }, [isOpen, filter]);

  // ===== 判断是否显示 AI 分析按钮 =====
  const shouldShowAnalyzeButton = () => {
    return (
      title.includes('评论') 
    );
  };

  // ===== AI 分析当前下钻数据 =====
  const analyzeCurrentData = async () => {
    if (!data || data.length === 0) return;

    const messages =  data
    .map(row => row.conmment?.trim()) // 注意：conmment 不是 comment
    .filter(text => text && text.length > 0); // 过滤空内容

    if (messages.length === 0) {
      alert('没有有效评论可供分析');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setShowAnalysis(true);

    try {
      const response = await fetch('http://localhost:5000/api/analyze-single-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages })
      });

      const result = await response.json();
      
      if (result.error) {
        setAnalysisResult(`分析失败: ${result.error}`);
      } else {
        setAnalysisResult(result.analysis);
      }
    } catch (err) {
      console.error('AI 分析失败:', err);
      setAnalysisResult('网络错误，请检查后端是否运行');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!isOpen) return null;

  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) {
    console.error('Missing #modal-root element in index.html');
    return null;
  }

  return createPortal(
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
        maxWidth: '1200px',
        maxHeight: '90vh',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        display: 'flex',
        flexDirection: 'column'
      }} onClick={e => e.stopPropagation()}>
        
        {/* 标题栏 */}
        <div style={{
          padding: '16px 24px',
          backgroundColor: '#FB7299',
          color: 'white',
          fontWeight: 'bold'
        }}>
          {title}
        </div>

        {/* 内容区 */}
        <div style={{ 
          padding: '16px', 
          overflow: 'auto', 
          flex: 1,
          minHeight: '100px'
        }}>
          {loading ? (
            <p>加载中...</p>
          ) : data.length === 0 ? (
            <p>暂无数据</p>
          ) : (
            <>
                          {/* AI 分析结果 */}
              {showAnalysis && (
                <div style={{ 
                  padding: '12px', 
                  backgroundColor: '#f8f9fa', 
                  borderRadius: '8px',
                  marginTop: '12px',
                  maxHeight: '200px',
                  overflow: 'auto'
                }}>
                  <div style={{ fontWeight: 'bold', color: '#FB7299', marginBottom: '6px' }}>
                    🤖 AI 分析结果：
                  </div>
                  {isAnalyzing ? (
                    <p>正在分析中...</p>
                  ) : analysisResult ? (
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                      {analysisResult}
                    </div>
                  ) : null}
                </div>
              )}
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '14px',
                tableLayout: 'fixed'
              }}>
                <thead>
                  <tr>
                    {COLUMNS.map(col => (
                      <th key={col} style={{
                        border: '1px solid #eee',
                        padding: '8px',
                        backgroundColor: '#f8f9fa',
                        textAlign: 'left',
                        width: getColumnWidth(col)
                      }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, idx) => (
                    <tr key={idx}>
                      {COLUMNS.map(col => {
                        const value = row[col] || '';
                        
                        if (col === 'rootcontent') {
                          const shortText = value.length > 3 ? value.substring(0, 3) + '...' : value;
                          return (
                            <td
                              key={col}
                              title={value}
                              style={{
                                border: '1px solid #eee',
                                padding: '8px',
                                verticalAlign: 'top',
                                width: '10%',
                                wordBreak: 'break-word'
                              }}
                            >
                              {shortText}
                            </td>
                          );
                        }
                        
                        return (
                          <td
                            key={col}
                            style={{
                              border: '1px solid #eee',
                              padding: '8px',
                              verticalAlign: 'top',
                              width: col === 'conmment' ? '30%' : '8%',
                              wordBreak: 'break-word'
                            }}
                          >
                            {value}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>


            </>
          )}
        </div>

        {/* 按钮区域 */}
        <div style={{ 
          padding: '12px', 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          {/* AI 分析按钮（仅在特定排行榜下钻时显示） */}
          {shouldShowAnalyzeButton() && (
            <button
              onClick={analyzeCurrentData}
              disabled={isAnalyzing}
              style={{
                padding: '6px 12px',
                backgroundColor: isAnalyzing ? '#ccc' : '#FB7299',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: isAnalyzing ? 'not-allowed' : 'pointer',
                fontSize: '12px'
              }}
            >
              {isAnalyzing ? '分析中...' : '🤖 AI 分析'}
            </button>
          )}
          
          <button
            onClick={onClose}
            style={{
              padding: '6px 16px',
              backgroundColor: '#666',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            关闭
          </button>
        </div>
      </div>
    </div>,
    modalRoot
  );
}