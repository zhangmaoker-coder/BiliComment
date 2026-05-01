// frontend/src/pages/NextPage.tsx
import React from 'react';
import { useState } from 'react';
import RootGroupGraph from '../components/RootGroupGraph';
import UserInteractionsModal from '../components/UserInteractionsModal';
import TopicAnalysisModal from '../components/TopicAnalysisModal';
// 👇 新增：定义 RootGroup 数据结构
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

interface RootGroup {
  rootid: string;
  rootcontent: string;
  nodeCount: number;
  nodes: GraphNode[];
  links: GraphLink[];
}

interface NextPageProps {
  analysisData: any;
}


export default function NextPage({ analysisData }: NextPageProps) {
  // 👇 添加类型注解
  const topRootGroups: RootGroup[] = analysisData?.charts?.topRootGroups || [];
  const [activeTab, setActiveTab] = useState(0);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const [analysisResult, setAnalysisResult] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  
// ===== AI 分析当前主题的函数 =====
const analyzeCurrentTopic = async () => {
  const currentGroup = topRootGroups[activeTab];
  if (!currentGroup) {
    alert('当前无主题数据');
    return;
  }

  // 从原始数据中筛选出该 rootid 的所有评论
  const allRecords = analysisData?.rawRecords || [];
  const rootId = currentGroup.rootid;
  
  const topicComments = allRecords.filter((r:any) => r.rootid === rootId);

  if (topicComments.length === 0) {
    alert('该主题下没有评论数据');
    return;
  }

  // 准备发送给大模型的消息格式
  const messages = topicComments.map((record: any)  => ({
    comment: record.comment
  }));

  // 显示加载状态
  setIsAnalyzing(true);
  setShowAnalysisModal(true);
  setAnalysisResult('');

  try {
    const response = await fetch('http://localhost:5000/api/analyze-topic', {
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
    setAnalysisResult('网络错误，请确保后端正在运行');
  } finally {
    setIsAnalyzing(false);
  }
};


  return (
    <div style={{
      backgroundColor: '#f4f5f7',
      minHeight: '100vh',
      padding: '24px 16px'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%'
      }}>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: 'bold',
          color: '#FB7299',
          marginBottom: '24px',
          textAlign: 'center'
        }}>
          主题用户关系图
        </h1>

        {topRootGroups.length > 0 ? (
          <>
            {/* Tab 标签 */}
            <div style={{ 
              display: 'flex', 
              gap: '8px', 
              marginBottom: '24px', 
              flexWrap: 'wrap' 
            }}>
              {topRootGroups.map((group, index) => ( // 👈 现在 group 有明确类型
                <button
                  key={index}
                  onClick={() => setActiveTab(index)}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: activeTab === index ? '#FB7299' : '#e9ecef',
                    color: activeTab === index ? 'white' : '#333',
                    border: '1px solid #dee2e6',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '150px'
                  }}
                  title={`主题: ${group.rootcontent || ''}`}
                >
                  主题 {index + 1} ({group.nodeCount}人)
                </button>
              ))}
            </div>

            {/* 当前选中的关系图 */}
            <RootGroupGraph
              rootcontent={topRootGroups[activeTab].rootcontent}
              nodes={topRootGroups[activeTab].nodes}
              links={topRootGroups[activeTab].links}
              onNodeClick={setSelectedUserId} // 👈 设置选中的用户ID
            />
{/* 分析按钮 */}
<div style={{ textAlign: 'center', marginTop: '16px' }}>
  <button
    onClick={analyzeCurrentTopic}
    disabled={isAnalyzing}
    style={{
      padding: '10px 24px',
      backgroundColor: isAnalyzing ? '#ccc' : '#FB7299',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: isAnalyzing ? 'not-allowed' : 'pointer',
      fontSize: '16px',
      fontWeight: '500'
    }}
  >
    {isAnalyzing ? '分析中...' : '🤖 豆包来分析'}
  </button>
</div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            暂无讨论主题数据
          </div>
        )}
      </div>
      
      {/* 👇 互动详情弹窗 */}
      {selectedUserId && (
        <UserInteractionsModal
          isOpen={true}
          onClose={() => setSelectedUserId(null)}
          userId={selectedUserId}
        />
      )}
      {/* 分析结果弹窗 */}
<TopicAnalysisModal
  isOpen={showAnalysisModal}
  onClose={() => setShowAnalysisModal(false)}
  analysis={analysisResult}
  loading={isAnalyzing}
/>
    </div>
  );
}