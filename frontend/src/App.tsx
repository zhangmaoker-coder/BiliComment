// // src/App.tsx
// import React, { useState } from 'react';
// import { analyzeFile } from '../services/api';
// import MetricCard from './components/MetricCard';
// import BarChart from './components/BarChart';
// import PieChart from './components/PieChart';
// import TableChart from './components/TableChart';
// // App.tsx 顶部
// import StackedBarChart from './components/StackedBarChart';
// import DrilldownModal from './components/DrilldownModal';
// import ScatterChart from './components/ScatterChart';
// import LineChart from './components/LineChart';

// // Bilibili 主题色
// const BILI_PRIMARY = '#FB7299'; // 主粉色
// const BILI_BACKGROUND = '#f4f5f7'; // 背景色
// const BILI_CARD_BG = '#ffffff';   // 卡片背景

// function App() {
//   const [result, setResult] = useState<any>(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [drilldownFilter, setDrilldownFilter] = useState<Record<string, any> | null>(null);
//   const [drilldownTitle, setDrilldownTitle] = useState('');
//   const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     setLoading(true);
//     setError(null);
//     try {
//       const data = await analyzeFile(file);
//       setResult(data);
//     } catch (err: any) {
//       console.error(err);
//       setError('分析失败: ' + (err.response?.data?.error || err.message));
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div style={{
//       backgroundColor: BILI_BACKGROUND,
//       minHeight: '100vh',
//       padding: '24px 16px'
//     }}>
// <button
//   onClick={() => setResult(null)}
//   style={{
//     position: 'fixed',
//     top: '24px',
//     right: '24px',
//     width: '40px',
//     height: '40px',
//     borderRadius: '50%',
//     backgroundColor: BILI_PRIMARY, // ← 粉色
//     color: 'white',
//     border: 'none',
//     cursor: 'pointer',
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     boxShadow: '0 2px 8px rgba(251, 114, 153, 0.4)',
//     zIndex: 1000,
//   }}
//   title="重新分析"
// >
//   {/* 内联 SVG 刷新图标 */}
//   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//     <path d="M23 12c0-3.03-1.91-5.64-4.5-6.5-1.03-2.07-3.09-3.5-5.5-3.5-3.87 0-7 3.13-7 7 0 .73.14 1.43.38 2.08M1 12c0 3.03 1.91 5.64 4.5 6.5 1.03 2.07 3.09 3.5 5.5 3.5 3.87 0 7-3.13 7-7 0-.73-.14-1.43-.38-2.08" />
//     <polyline points="10,12 13,9 13,15" />
//   </svg>
// </button>
//       <div style={{
//         maxWidth: '1800px',
//         margin: '0 auto',
//         width: '100%'
//       }}>
//         {/* 标题 */}
//         <h1 style={{
//           textAlign: 'center',
//           fontSize: '28px',
//           fontWeight: '600',
//           marginBottom: '24px',
//           color: '#333'
//         }}>
//           Bilibili Comment Dash
//         </h1>

//         {/* 上传区域  */}
//         <div style={{
//           textAlign: 'center',
//           marginBottom: '32px',
//           position: 'relative'
//         }}>
//           {!result && !loading && (
//             <>
//               <label
//                 htmlFor="csv-upload"
//                 style={{
//                   display: 'inline-block',
//                   padding: '12px 32px',
//                   fontSize: '16px',
//                   fontWeight: '500',
//                   backgroundColor: BILI_PRIMARY, // ← 主色
//                   color: 'white',
//                   borderRadius: '12px',
//                   cursor: 'pointer',
//                   boxShadow: '0 4px 12px rgba(251, 114, 153, 0.3)', // 粉色阴影
//                   transition: 'background-color 0.2s, transform 0.1s',
//                 }}
//                 onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
//                 onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
//                 onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
//               >
//                 📤 选择 CSV 文件
//               </label>
//               <input
//                 id="csv-upload"
//                 type="file"
//                 accept=".csv"
//                 onChange={handleFileChange}
//                 style={{
//                   position: 'absolute',
//                   left: '-9999px', // 隐藏原生 input
//                   opacity: 0,
//                   pointerEvents: 'none'
//                 }}
//               />
//             </>
//           )}

//           {loading && <p style={{ marginTop: '12px', color: '#4f46e5', fontWeight: '500' }}>正在分析，请稍候...</p>}
//           {error && <p style={{ marginTop: '12px', color: 'red' }}>{error}</p>}
//         </div>

//         {/* 数字指标区 */}
//         {result && (
//           <>
//             <div style={{
//               display: 'grid',
//               gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
//               gap: '20px',
//               marginBottom: '32px'
//             }}>
//               <MetricCard title="评论总数" value={result.metrics.totalComments} />
//               <MetricCard title="评论总长度" value={result.metrics.totalCommentLen} />
//               <MetricCard title="平均点赞数" value={result.metrics.avgLikes} />
//               <MetricCard title="总点赞数" value={result.metrics.totalLikes} />
//               <MetricCard title="多次参与人数" value={result.metrics.multiParticipationUsers} />
//               <MetricCard title="平均评论长度" value={result.metrics.avgCommentLen} />
//               <MetricCard title="参与人数占比" value={result.metrics.participationRate} />
//             </div>

//             {/* 图表区 - 使用更合理的网格 */}
//             <div style={{
//               display: 'grid',
//               gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
//               gap: '24px'
//             }}>
//               {/* 个人评论数量 TOP5 */}
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <TableChart
//                   title="👤 个人评论数量排行榜 TOP5"
//                   headers={['用户ID', '评论数']}
//                   rows={result.charts.userCommentTop.map((item: any) => [item.userId, item.count])}
//                   onRowClick={(row) => {
//                     const userId = row[0]; // 第一列是 user_id
//                     setDrilldownFilter({ user_id: userId });
//                     setDrilldownTitle(`用户 ${userId} 的所有评论`);
//                   }}
//                 />
//               </div>

//               {/* 被回复排行榜 */}
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <TableChart
//                   title="↩️ 被回复数量排行榜 TOP5"
//                   headers={['用户ID', '被回复数']}
//                   rows={result.charts.replyTop.map((item: any) => [item.user_id, item.count])}
//                       onRowClick={(row) => {
//       const userId = row[0]; // 第一列是 user_id
//       setDrilldownFilter({ user_id: userId });
//       setDrilldownTitle(`用户 ${userId} 的所有评论`);
//     }}
//                 />
//               </div>

//               {/* 地区分布 */}
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <BarChart
//                   title="🌍 地区-评论数量"
//                   data={result.charts.locationTop}
//                   xAxisName=""
//                   yAxisName="评论数"
//                   onBarClick={(regionName) => {
//                     setDrilldownFilter({ ip_location: regionName });
//                     setDrilldownTitle(`${regionName} 的所有评论`);
//                   }}
//                 />
//               </div>

//               {/* 评论字数排行榜 */}
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <TableChart
//                   title="📏 评论字数排行榜 TOP5"
//                   headers={['用户ID', '总字数']}
//                   rows={result.charts.commentLenTop.map((item: any) => [item.user_id, item.totalLen])}
//                                     onRowClick={(row) => {
//                     const userId = row[0]; // 第一列是 user_id
//                     setDrilldownFilter({ user_id: userId });
//                     setDrilldownTitle(`用户 ${userId} 的所有评论`);
//                   }}
//                 />
//               </div>

//               {/* 时分分布 */}
//             <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//               <BarChart
//                 title="⏰ 时分-评论数量"
//                 data={result.charts.timeDistribution}
//                 xAxisName=""
//                 yAxisName="评论数"
//               />
//             </div>

//               {/* 等级分布 */}
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <PieChart
//                   title="🎖️ 用户等级分布"
//                   data={result.charts.levelDistribution}
//                 />
//               </div>

//               {/* 性别分布 */}
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <PieChart
//                   title="⚧️ 性别分布"
//                   data={result.charts.sexDistribution}
//                 />
//               </div>

//               {/* 点赞排行榜 */}
//               {/* <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <TableChart
//                   title="👍 点赞数量排行榜 TOP5"
//                   headers={['用户ID', '总点赞数']}
//                   rows={result.charts.likeTop.map((item: any) => [item.user_id, item.totalLikes])}
//                                     onRowClick={(row) => {
//                     const userId = row[0]; // 第一列是 user_id
//                     setDrilldownFilter({ user_id: userId });
//                     setDrilldownTitle(`用户 ${userId} 的所有评论`);
//                   }}
//                 />
//               </div> */}
//             {/* 用户-地区堆积图 */}
//             {result.charts.userRegionStack.data.length > 0 && (
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <StackedBarChart
//                   title="🌍 用户-跨地区评论分布"
//                   data={result.charts.userRegionStack.data}
//                   regions={result.charts.userRegionStack.regions}
//                         onBarClick={(userId) => {
//         setDrilldownFilter({ user_id: userId });
//         setDrilldownTitle(`用户 ${userId} 的所有评论`);
//       }}
//                 />
//               </div>
//             )}
//             {/* 地区-评论数量（后10名） */}
//             {result.charts.locationBottom && result.charts.locationBottom.length > 0 && (
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <BarChart
//                   title="📍 地区-评论数量（后10名）"
//                   data={result.charts.locationBottom}
//                   xAxisName=""
//                   yAxisName="评论数"
//                   onBarClick={(regionName) => {
//                     setDrilldownFilter({ ip_location: regionName });
//                     setDrilldownTitle(`${regionName} 的所有评论`);
//                   }}
//                 />
//               </div>
//             )}
//             {/* 评论长度分布 */}
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <BarChart
//                   title="📊 评论长度分布"
//                   data={result.charts.commentLengthDistribution}
//                   xAxisName="字数区间"
//                   yAxisName="评论数"
//                 />
//               </div>
//             {result.charts.rawComments && result.charts.rawComments.length > 0 && (
//               <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//                 <ScatterChart
//                   title="🔍 点赞数 vs 评论长度"
//                   data={result.charts.rawComments}
//                     onPointClick={(commentId) => {
//                       setDrilldownFilter({ comment_id: commentId });
//                       setDrilldownTitle(`评论详情`);
//                     }}
//                 />
//               </div>
//             )}
// {result.charts.commentTimeTrend && result.charts.commentTimeTrend.length > 0 && (
//   <div style={{ backgroundColor: BILI_CARD_BG, borderRadius: '12px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
//     <LineChart
//       title="📅 评论时间趋势（按天）"
//       data={result.charts.commentTimeTrend}
//       xAxisName="日期"
//       yAxisName="评论数"
//     />
//   </div>
// )}
//             {/* 数据下钻弹窗 */}
//             {drilldownFilter && (
//               <DrilldownModal
//                 isOpen={true}
//                 onClose={() => setDrilldownFilter(null)}
//                 filter={drilldownFilter}
//                 title={drilldownTitle}
//               />
//             )}
//             </div>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// export default App;
// frontend/src/App.tsx
// frontend/src/App.tsx
import React, { useState, useEffect } from 'react';
import HomePage from './pages/HomePage';
import NextPage from './pages/NextPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'next'>('home');
    // 👇 提升状态到 App.tsx
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  // 👇 就在这里添加 useEffect
useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const shareId = urlParams.get('id');
  console.log(shareId)
  if (shareId) {
    fetch(`http://localhost:5000/api/share/${shareId}`)
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          alert('分享已过期');
        } else {
          console.log(data)
          setAnalysisResult(data);
        }
      })
      .catch(err => {
        console.error('Load share failed:', err);
        alert('加载分享内容失败');
      });
  }
}, []);
  const pageStyle = {
    position: 'relative' as const,
    width: '100%',
    transition: 'transform 0.5s ease-in-out',
    // 👇 确保页面内容不溢出
    boxSizing: 'border-box' as 'border-box' 
  };

  return (
    <div style={{ 
      overflowX: 'hidden',   // 隐藏水平滚动条
      overflowY: 'auto',     // 垂直滚动按需显示
      width: '100vw',
      boxSizing: 'border-box' as 'border-box' 
    }}>
      {/* 主页面 */}
      <div style={{
        ...pageStyle,
        transform: currentPage === 'home' ? 'translateX(0)' : 'translateX(-100%)'
      }}>
        <HomePage onAnalysisComplete={setAnalysisResult} initialData={analysisResult} />
      </div>

      {/* 下一页 */}
      <div style={{
        ...pageStyle,
        position: 'absolute' as const,
        top: 0,
        left: '100%',
        transform: currentPage === 'next' ? 'translateX(-100%)' : 'translateX(0)'
      }}>
        <NextPage analysisData={analysisResult} />
      </div>

      {/* 下一页按钮 - 右下角 */}
      {currentPage === 'home' && (
        <button
          onClick={() => setCurrentPage('next')}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            padding: '12px 24px',
            backgroundColor: '#FB7299',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '500',
            boxShadow: '0 4px 12px rgba(251, 114, 153, 0.3)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <span>下一页</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      )}

      {/* 上一页按钮 - 左下角 */}
      {currentPage === 'next' && (
        <button
          onClick={() => setCurrentPage('home')}
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '24px',
            padding: '12px 24px',
            backgroundColor: '#666',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '500',
            boxShadow: '0 4px 12px rgba(102, 102, 102, 0.3)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M15 6l-6 6 6 6" />
          </svg>
          <span>上一页</span>
        </button>
      )}
    </div>
  );
}