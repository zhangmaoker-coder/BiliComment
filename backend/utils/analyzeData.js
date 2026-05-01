// backend/utils/analyzeData.js
function cleanValue(str) {
  if (typeof str !== 'string') return str;
  return str.trim().replace(/_+$/, ''); // 移除末尾下划线
}

function safeParseInt(str) {
  if (typeof str !== 'string') return 0;
  const cleaned = cleanValue(str);
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? 0 : num;
}

function analyzeData(records) {
  // 过滤有效行（必须包含 comment 和 user_id）
  const validRecords = records
    .filter(r => r.comment_id)
    .map(r => ({
      comment_id: r.comment_id,
      comment: cleanValue(r.conmment),
      time_ym: cleanValue(r.time_ym),
      time_h: cleanValue(r.time_h),
      ip_location: cleanValue(r.ip_location) || '未知',
      like_count: safeParseInt(r.like_count),
      sub_comment_count: safeParseInt(r.sub_comment_count),
      user_id: r.user_id,
      maoker: cleanValue(r.maoker),
      nickname: cleanValue(r.nickname) || r.user_id,
      sex: cleanValue(r.sex) || '未知',
      conmmentLen: safeParseInt(r.conmmentLen),
      current_level: cleanValue(r.current_level) || '未知',
      parent_reply_member: r.parent_reply_member || '',
      avatar: cleanValue(r.avatar) || '',
      rootid:r.rootid,
      rootcontent:r.rootcontent,
      parent_str:r.parent_str
    }));

  if (validRecords.length === 0) {
    throw new Error('未找到有效评论数据');
  }

  // ========== 以下统计逻辑保持不变 ==========
  const totalComments = validRecords.length;
  const totalCommentLen = validRecords.reduce((sum, r) => sum + r.conmmentLen, 0);
  const totalLikes = validRecords.reduce((sum, r) => sum + r.like_count, 0);
  const avgLikes = totalComments ? (totalLikes / totalComments).toFixed(2) : 0;
  const avgCommentLen = totalComments ? (totalCommentLen / totalComments).toFixed(2) : 0;

  // 用户参与统计
  const userMap = new Map();
  validRecords.forEach(r => {
    userMap.set(r.user_id, (userMap.get(r.user_id) || 0) + 1);
  });
  const uniqueUsers = userMap.size;
  const multiParticipationUsers = Array.from(userMap.values()).filter(count => count >= 2).length;
  const participationRate = totalComments ? ((uniqueUsers / totalComments) * 100).toFixed(2) : 0;

  // 词云（仅中文/英文词，过滤纯数字）
  const wordCount = {};
  validRecords.forEach(r => {
    const words = (r.comment || '')
      .replace(/[^\w\u4e00-\u9fa5]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 1 && !/^\d+$/.test(w));
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1;
    });
  });
  const wordCloudData = Object.entries(wordCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 100)
    .map(([name, value]) => ({ name, value }));

  // TOP5: 个人评论数量
  const userCommentCount = Array.from(userMap.entries())
    .map(([userId, count]) => ({ userId, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // TOP5: 被回复数量
  const replyCountTop = [...validRecords]
    .map(r => ({ 
      user_id: r.user_id,
      count: r.sub_comment_count 
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 地区分布
  // 地区分布（全部）
  const locationCount = {};
  validRecords.forEach(r => {
    const loc = r.ip_location || '未知';
    locationCount[loc] = (locationCount[loc] || 0) + 1;
  });

  // 转为数组并排序
  const allLocations = Object.entries(locationCount)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value); // 从高到低

  // 前10名
  const top10Locations = allLocations.slice(0, 10);

  // 后10名（注意：要从低到高取，再反转为从高到低显示）
  const bottom10Locations = allLocations.slice(-20).reverse(); // 取最后10个，然后反转（让柱状图从左到右递增）

  // 评论长度 TOP5
  const userCommentLenMap = new Map();
  validRecords.forEach(r => {
    const userId = r.user_id;
    const len = parseInt(r.conmmentLen) || 0;
    userCommentLenMap.set(userId, (userCommentLenMap.get(userId) || 0) + len);
  });
  const lenTop = Array.from(userCommentLenMap.entries())
    .map(([user_id, totalLen]) => ({ user_id, totalLen }))
    .sort((a, b) => b.totalLen - a.totalLen)
    .slice(0, 5);
// ===== 评论时间趋势（按天）=====
const dateCount = {};
validRecords.forEach(r => {
  const date = r.time_ym?.replace(/_$/, '') || '未知'; // 清理下划线
  dateCount[date] = (dateCount[date] || 0) + 1;
});

// 按日期排序
const timeTrend = Object.entries(dateCount)
  .sort((a, b) => a[0].localeCompare(b[0]))
  .map(([date, count]) => ({ name: date, value: count }));
  // 时分分布
  const hourMinuteCount = {};
  validRecords.forEach(r => {
    const timeH = r.time_h || '';
    const parts = timeH.split(':');
    if (parts.length >= 2) {
      const hm = `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
      hourMinuteCount[hm] = (hourMinuteCount[hm] || 0) + 1;
    }
  });
  const timeData = Object.entries(hourMinuteCount)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, value]) => ({ name, value }));

  // 等级分布
  const levelCount = {};
  validRecords.forEach(r => {
    const level = r.current_level || '未知';
    levelCount[level] = (levelCount[level] || 0) + 1;
  });
  const levelData = Object.entries(levelCount).map(([name, value]) => ({ name, value }));

  // 性别分布
  const sexCount = {};
  validRecords.forEach(r => {
    const sex = r.sex || '未知';
    sexCount[sex] = (sexCount[sex] || 0) + 1;
  });
  const sexData = Object.entries(sexCount).map(([name, value]) => ({ name, value }));

  // 点赞 TOP5
  const userLikeMap = new Map();
  validRecords.forEach(r => {
    const userId = r.user_id;
    const likes = parseInt(r.like_count) || 0;
    userLikeMap.set(userId, (userLikeMap.get(userId) || 0) + likes);
  });
  const likeTop = Array.from(userLikeMap.entries())
    .map(([user_id, totalLikes]) => ({ user_id, totalLikes }))
    .sort((a, b) => b.totalLikes - a.totalLikes)
    .slice(0, 5);
// 在 return 之前添加 ↓↓↓

// ===== 新增：用户-地区堆积数据 =====
const userRegionMap = new Map(); // user_id -> { region: count }

validRecords.forEach(r => {
  const userId = r.user_id;
  const region = r.ip_location || '未知';
  if (!userRegionMap.has(userId)) {
    userRegionMap.set(userId, new Map());
  }
  const regionMap = userRegionMap.get(userId);
  regionMap.set(region, (regionMap.get(region) || 0) + 1);
});

// 只保留有 ≥2 个不同地区的用户
const multiRegionUsers = Array.from(userRegionMap.entries())
  .filter(([userId, regionMap]) => regionMap.size >= 2)
  .map(([userId, regionMap]) => {
    const regions = Array.from(regionMap.entries()).map(([region, count]) => ({ region, count }));
    return { userId, regions };
  })
  .slice(0, 10); // 取前10个用户（避免图表太宽）

// 转为 ECharts 所需格式
const userRegionStackData = multiRegionUsers.map(user => {
  const series = {};
  user.regions.forEach(({ region, count }) => {
    series[region] = count;
  });
  return {
    name: user.userId,
    ...series
  };
});
// ===== 评论长度分布直方图 =====
const lengthBuckets = [
  { name: '0-10', min: 0, max: 10 },
  { name: '10-50', min: 10, max: 50 },
  { name: '50-100', min: 50, max: 100 },
  { name: '100-200', min: 100, max: 200 },
  { name: '200+', min: 200, max: Infinity }
];

const lengthDistribution = lengthBuckets.map(bucket => {
  const count = validRecords.filter(r => {
    const len = parseInt(r.conmmentLen) || 0;
    return len >= bucket.min && len < bucket.max;
  }).length;
  return { name: bucket.name, value: count };
});
// 获取所有出现过的地区（用于图例）
const allRegions = [...new Set(
  multiRegionUsers.flatMap(user => user.regions.map(r => r.region))
)];
// ===== 用户对话链分析 =====
const conversationMap = new Map(); // key: "userA_userB", value: { count, chain: [] }

validRecords.forEach(record => {
  const author = record.user_id;
  const target = record.parent_reply_member;
  
  // 跳过无效数据
  if (!author || !target || author === target) return;
  
  // 创建标准化的对话键（确保 A_B 和 B_A 是同一个键）
  const [user1, user2] = [author, target].sort();
  const conversationKey = `${user1}_${user2}`;
  
  if (!conversationMap.has(conversationKey)) {
    conversationMap.set(conversationKey, { 
      userA: user1, 
      userB: user2, 
      count: 0, 
      messages: [] 
    });
  }
  
  const conversation = conversationMap.get(conversationKey);
  conversation.count++;
  conversation.messages.push({
    author,
    target,
    comment: record.comment,
    time_ym: record.time_ym,
    time_h: record.time_h,
    comment_id: record.comment_id,
    avatar: record.avatar || '', // 假设你有 avatar 字段
    nickname: record.nickname || ''
  });
});

// 获取 TOP3 最长对话链
const topConversations = Array.from(conversationMap.values())
  .sort((a, b) => b.count - a.count)
  .slice(0, 1)
  .map(conv => ({
    userA: conv.userA,
    userB: conv.userB,
    messageCount: conv.count,
    messages: conv.messages
      .sort((a, b) => a.time_ym.localeCompare(b.time_ym)) // 按时间排序
  }));

  // ===== 按 rootid 分组的关系图分析 =====
const rootGroupMap = new Map();

validRecords.forEach(record => {
  const rootId = record.rootid;
  if (!rootId) return;
  
  if (!rootGroupMap.has(rootId)) {
    rootGroupMap.set(rootId, {
      rootid: rootId,
      rootcontent: record.rootcontent || '',
      users: new Map(), // user_id -> { inDegree, outDegree }
      links: new Map()  // "userA_userB" -> count
    });
  }
  
  const group = rootGroupMap.get(rootId);
  const author = record.user_id;
  const target = record.parent_reply_member;
  
  // 跳过无效数据
  if (!author || !target || author === target) return;
  
  // 更新用户度数
  if (!group.users.has(author)) {
    group.users.set(author, { inDegree: 0, outDegree: 0 });
  }
  if (!group.users.has(target)) {
    group.users.set(target, { inDegree: 0, outDegree: 0 });
  }
  
  group.users.get(author).outDegree++;
  group.users.get(target).inDegree++;
  
  // 更新链接（双向合并）
  const [u1, u2] = [author, target].sort();
  const linkKey = `${u1}@${u2}`;
  group.links.set(linkKey, (group.links.get(linkKey) || 0) + 1);
});
console.log(rootGroupMap)
// 转换为数组并排序（取 TOP10）
const topRootGroups = Array.from(rootGroupMap.values())
  .sort((a, b) => b.users.size - a.users.size) // 按用户数排序
  .slice(0, 10)
  .map(group => {
    // 转换用户数据为 ECharts nodes
    const nodes = Array.from(group.users.entries()).map(([userId, degrees]) => ({
      id: userId,
      name: userId.replace(/_$/, ''), // 显示名
      symbolSize: Math.max(20, (degrees.inDegree + degrees.outDegree) * 5), // 节点大小
      value: degrees.inDegree + degrees.outDegree
    }));
    
    // 转换链接数据为 ECharts links
    const links = Array.from(group.links.entries()).map(([key, count]) => {
      const [source, target] = key.split('@');
      return { source, target, value: count };
    });
    
    return {
      rootid: group.rootid,
      rootcontent: group.rootcontent,
      nodeCount: nodes.length,
      nodes,
      links
    };
  });

  // ===== 被回复分析（辐射状层级图）=====
const replyTreeMap = new Map();

validRecords.forEach(record => {
  const rootId = record.rootid;
  const commentId = record.comment_id;
  const parentId = record.parent_str; // 当前评论回复的评论ID
  
  if (!rootId) return;
  
  // 初始化根评论
  if (!replyTreeMap.has(rootId)) {
    replyTreeMap.set(rootId, {
      id: rootId,
      name: `根评论_${rootId}`,
      children: [],
      replyCount: 0
    });
  }
  
  // 统计直接回复根评论的数量
  if (!parentId || parentId === rootId) {
    replyTreeMap.get(rootId).replyCount++;
  }
});

// 获取 TOP5 被回复最多的根评论
const topReplyRoots = Array.from(replyTreeMap.values())
  .sort((a, b) => b.replyCount - a.replyCount)
  .slice(0, 5)
  .map(root => ({
    rootId: root.id,
    rootContent: validRecords.find(r => r.rootid === root.id)?.rootcontent || '无内容',
    replyCount: root.replyCount
  }));
// ↑↑↑ 添加到 return 对象中
  return {
    metrics: {
      totalComments,
      totalCommentLen,
      avgLikes,
      totalLikes,
      multiParticipationUsers,
      avgCommentLen,
      participationRate: `${participationRate}%`,
    },
    charts: {
      wordCloud: wordCloudData,
      userCommentTop: userCommentCount,
      replyTop: replyCountTop,
      locationTop: top10Locations,      // 前10
      locationBottom: bottom10Locations,  // 后10
      commentLenTop: lenTop,
      timeDistribution: timeData,
      levelDistribution: levelData,
      sexDistribution: sexData,
      likeTop: likeTop,
      userRegionStack: {
        data: userRegionStackData,
        regions: allRegions
      },
      commentLengthDistribution: lengthDistribution,
      rawComments: validRecords.map(r => ({
        conmmentLen: parseInt(r.conmmentLen) || 0,
        like_count: parseInt(r.like_count) || 0,
        comment_id: r.comment_id 
    })).filter(r => r.conmmentLen > 0),
    commentTimeTrend: timeTrend,
    topConversations: topConversations,
    topRootGroups: topRootGroups ,
    topReplyRoots: topReplyRoots 
    },
    rawRecords: validRecords // 👈 添加这一行
  };
}

module.exports = analyzeData;