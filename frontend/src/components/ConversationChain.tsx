// src/pages/components/ConversationChain.tsx
import React from 'react';

interface Message {
  author: string;
  target: string;
  comment: string;
  time_ym: string;
  time_h: string;
  comment_id: string;
  avatar: string;
  nickname: string;
}

interface ConversationChainProps {
  userA: string;
  userB: string;
  messageCount: number;
  messages: Message[];
}

export default function ConversationChain({ 
  userA, userB, messageCount, messages 
}: ConversationChainProps) {
  // 简化用户ID显示（去掉末尾的 _）
  const displayNameA = userA.replace(/_$/, '');
  const displayNameB = userB.replace(/_$/, '');

  return (
    <div style={{ 
      backgroundColor: '#fff', 
      borderRadius: '12px', 
      padding: '24px',
      marginBottom: '24px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
    }}>
      {/* 标题 */}
      <div style={{ 
        fontSize: '18px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: '#333'
      }}>
        🗨️
        <span style={{ 
          fontSize: '14px', 
          fontWeight: 'normal', 
          color: '#666',
          marginLeft: '8px'
        }}>
          (共 {messageCount} 条消息)
        </span>
      </div>

      {/* 对话内容 */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        gap: '12px'
      }}>
        {messages.map((msg, index) => {
          // 判断消息方向
          const isUserA = msg.author === userA;
          const avatar = msg.avatar ;
          
          return (
            <div 
              key={index}
              style={{
                display: 'flex',
                justifyContent: isUserA ? 'flex-start' : 'flex-end'
              }}
            >
              {/* 消息气泡 */}
              <div style={{
                backgroundColor: isUserA ? '#FB7299' : '#00A1D6', // 粉色 vs 蓝色
                color: 'white',
                padding: '12px 16px',
                borderRadius: '18px',
                maxWidth: '70%',
                wordBreak: 'break-word',
                position: 'relative'
              }}>
                <div style={{ fontSize: '14px', fontWeight: '500' }}>
                  {msg.nickname || msg.author.replace(/_$/, '')}         {msg.time_ym.replace(/_$/, '')} {msg.time_h}
                </div>
                <div style={{ fontSize: '14px', marginTop: '4px' }}>
                  {msg.comment}
                </div>
                <div style={{ 
                  fontSize: '12px', 
                  opacity: 0.8, 
                  marginTop: '6px',
                  textAlign: 'right'
                }}>
                  
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}