// src/components/UserInteractionsModal.tsx
import React from 'react';
import  { useState, useEffect } from 'react';
interface UserInteractionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
}

const afterCOLUMNS = [
   'conmment',  'time_h'
];

const COLUMNS = [
   'nickname','conmment',  'time_h',
  'ip_location', 'user_id'
];

export default function UserInteractionsModal({ 
  isOpen, 
  onClose, 
  userId 
}: UserInteractionsModalProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !userId) return;

    setLoading(true);
    fetch('http://localhost:5000/api/user-interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    })
      .then(res => res.json())
      .then(result => {
        setData(result);
      })
      .catch(err => {
        console.error('Failed to load user interactions:', err);
        alert('加载失败');
      })
      .finally(() => setLoading(false));
  }, [isOpen, userId]);

  if (!isOpen) return null;
const getUserInfo = (data: any) => {
  if (!data) return { nickname: '', sex: '', ip_location: '' };
  
  const allRecords = [...data.repliesFromOthers, ...data.repliesToOthers];
  const userRecord = allRecords.find((r: any) => r.user_id === data.userId);
  
  return {
    nickname: userRecord?.nickname || '未知',
    sex: userRecord?.sex || '未知',
    ip_location: userRecord?.ip_location || '未知'
  };
};

const userInfo = data ? getUserInfo(data) : { nickname: '加载中', sex: '', ip_location: '' };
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
        maxWidth: '1200px',
        maxHeight: '90vh',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        display: 'flex',
        flexDirection: 'column'
      }} onClick={e => e.stopPropagation()}>
        
{/* 标题区域 */}
<div style={{
  padding: '16px 24px',
  backgroundColor: '#FB7299',
  color: 'white',
  fontWeight: 'bold'
}}>
  来自 {userInfo.ip_location} · {userInfo.sex} · 昵称为 “{userInfo.nickname}” 的用户互动详情
</div>

        <div style={{ 
          padding: '16px', 
          overflow: 'auto', 
          flex: 1,
          display: 'flex',
          gap: '24px'
        }}>
          {loading ? (
            <p>加载中...</p>
          ) : !data ? (
            <p>暂无数据</p>
          ) : (
            <>
              {/* 左侧：回复别人的评论 */}
              <div style={{ flex: 1 }}>
                <h3 style={{ 
                  marginBottom: '12px', 
                  color: '#FB7299',
                  borderBottom: '2px solid #FB7299',
                  paddingBottom: '4px'
                }}>
                  📤 回复别人的评论 ({data.totalRepliesTo} 条)
                </h3>
                {data.repliesToOthers.length === 0 ? (
                  <p>无数据</p>
                ) : (
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '12px'
                  }}>
                    <thead>
                      <tr>
                        {afterCOLUMNS.map(col => (
                          <th key={col} style={{
                            border: '1px solid #eee',
                            padding: '6px',
                            backgroundColor: '#f8f9fa',
                            textAlign: 'left'
                          }}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.repliesToOthers.map((row: any, idx: number) => (
                        <tr key={idx}>
                          {afterCOLUMNS.map(col => (
                            <td key={col} style={{
                              border: '1px solid #eee',
                              padding: '6px',
                              verticalAlign: 'top'
                            }}>{row[col] || ''}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* 右侧：被别人回复的评论 */}
              <div style={{ flex: 1 }}>
                <h3 style={{ 
                  marginBottom: '12px', 
                  color: '#00A1D6',
                  borderBottom: '2px solid #00A1D6',
                  paddingBottom: '4px'
                }}>
                  📥 被别人回复的评论 ({data.totalRepliesFrom} 条)
                </h3>
                {data.repliesFromOthers.length === 0 ? (
                  <p>无数据</p>
                ) : (
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '12px'
                  }}>
                    <thead>
                      <tr>
                        {COLUMNS.map(col => (
                          <th key={col} style={{
                            border: '1px solid #eee',
                            padding: '6px',
                            backgroundColor: '#f8f9fa',
                            textAlign: 'left'
                          }}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.repliesFromOthers.map((row: any, idx: number) => (
                        <tr key={idx}>
                          {COLUMNS.map(col => (
                            <td key={col} style={{
                              border: '1px solid #eee',
                              padding: '6px',
                              verticalAlign: 'top'
                            }}>{row[col] || ''}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>

        <div style={{ padding: '12px', textAlign: 'right' }}>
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
    </div>
  );
}