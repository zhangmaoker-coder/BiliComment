// backend/server.js
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { parse } = require('csv-parse');
const stream = require('stream');

const analyzeData = require('./utils/analyzeData');

const app = express();
const PORT = 5000;
app.use(express.json({ limit: '10mb' })); // ← 关键！解析 application/json
app.use(cors());
// ===== 临时分享存储（内存中，重启丢失）=====
const shareStore = new Map();
const upload = multer({ storage: multer.memoryStorage() });
let globalRecords = []; // 保存原始解析后的数据（用于下钻）
app.post('/api/analyze', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // === 编码检测（保持不变）===
    const buffer = req.file.buffer;
    const detected = require('jschardet').detect(buffer);
    const encoding = detected.encoding || 'UTF-8';
    let csvString;
    if (encoding === 'UTF-8' || encoding === 'ascii') {
      csvString = buffer.toString('utf8');
    } else {
      const iconv = require('iconv-lite');
      csvString = iconv.decode(buffer, encoding);
    }

    // === 使用流式解析（支持多行字段）===
    const records = [];
    const parser = parse({
      columns: true,
      skip_empty_lines: true,
      delimiter: ',',
      quote: '"',
      relax_column_count: true,
      relax_quotes: true,
      bom: true,
      trim: true,
    });

    parser.on('data', (record) => {
      records.push(record);
    });

    parser.on('end', () => {
      try {
        globalRecords = records; // ← 新增这行！
        const result = analyzeData(records);
        res.json(result);
      } catch (err) {
        console.error('Analysis error:', err);
        res.status(500).json({ error: '分析失败', message: err.message });
      }
    });

    parser.on('error', (err) => {
      console.error('CSV Parse error:', err);
      res.status(500).json({ error: 'CSV 解析失败', message: err.message });
    });

    // 将字符串转为流
    const readableStream = new stream.Readable();
    readableStream.push(csvString);
    readableStream.push(null); // 结束流
    readableStream.pipe(parser);

  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: '上传失败', message: err.message });
  }
});

// ===== 新增：数据下钻 API =====
app.post('/api/drilldown', (req, res) => {
  try {
  console.log('===drilldown DEBUG INFO ===');
  console.log('Parsed body:', req.body);
  console.log('==================');
    const { filter } = req.body;
    
    if (!globalRecords.length) {
      return res.status(400).json({ error: '请先上传文件' });
    }

    // 执行过滤（支持多字段）
    const filtered = globalRecords.filter(record => {
      for (const [key, value] of Object.entries(filter)) {
        if (record[key] !== value) return false;
      }
      return true;
    });

    // 返回原始字段（按你 CSV 的列）
    res.json({
      data: filtered,
      total: filtered.length
    });
  } catch (err) {
    console.error('Drilldown error:', err);
    res.status(500).json({ error: '下钻查询失败' });
  }
});

// ===== 新增：用户互动详情 API =====
app.post('/api/user-interactions', (req, res) => {
  try {
    const { userId } = req.body;
      console.log('===interactions DEBUG INFO ===');
  console.log('Parsed body:', req.body);
  console.log('==================');
    if (!userId || !globalRecords.length) {
      return res.status(400).json({ error: '无效的用户ID或未上传文件' });
    }

    // 查询该用户的所有互动
    const interactions = {
      repliesToOthers: [], // 该用户回复别人的评论
      repliesFromOthers: [] // 别人回复该用户的评论
    };

    globalRecords.forEach(record => {
      // 该用户回复别人
      if (record.user_id === userId) {
        interactions.repliesToOthers.push(record);
      }
      // 别人回复该用户
      if (record.parent_reply_member === userId) {
        interactions.repliesFromOthers.push(record);
      }
    });

    res.json({
      userId,
      repliesToOthers: interactions.repliesToOthers,
      repliesFromOthers: interactions.repliesFromOthers,
      totalRepliesTo: interactions.repliesToOthers.length,
      totalRepliesFrom: interactions.repliesFromOthers.length
    });
  } catch (err) {
    console.error('User interactions error:', err);
    res.status(500).json({ error: '查询失败' });
  }
});

// 豆包模型
// ===== 大模型分析接口1 =====
app.post('/api/analyze-topic', async (req, res) => {
  try {
    const { messages } = req.body; // 消息数组 [{author, comment, time}]

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: '消息列表不能为空' });
    }

    // 构建提示词（Prompt）
    const prompt = `
你是一个社区内容分析师，请根据以下双方用户讨论内容，用中文总结：
1. 讨论的核心主题是什么？
2. 用户的主要观点有哪些？
3. 是否存在争议或分歧？
4. 整体情绪是正面、负面还是中性？
5. 是否急了？哪个用户急了？
请用简洁、结构化的方式回答，不要超过200字。
不允许使用markdown格式
双方讨论内容如下：
${messages.map(m => ` ${m.author}: ${m.comment}`).join('\n')}
`;

    // 调用火山引擎大模型
    const response = await fetch('https://ark.cn-beijing.volces.com/api/v3/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer 1ace1c56-8da9-4f78-a50d-8f361f72051b' // 👈 替换为你的 API Key
      },
      body: JSON.stringify({
        model: "doubao-seed-1-6-flash-250828",
        messages: [{ role: "user", content: prompt }],
        thinking: { type: "disabled" }
      })
    });

    const result = await response.json();
    
    if (result.error) {
      throw new Error(result.error.message || '大模型调用失败');
    }

    const analysis = result.choices[0].message.content;
    res.json({ analysis });

  } catch (err) {
    console.error('Topic analysis error:', err);
    res.status(500).json({ error: '分析失败，请稍后重试' });
  }
});





app.post('/api/analyze-single-topic', async (req, res) => {
  try {
    const { messages } = req.body; // 消息数组 [{author, comment, time}]
    console.log('收到数据:', req.body);
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: '消息列表不能为空' });
    }

    // 构建提示词（Prompt）
    const prompt = `
你是一个社区内容分析师，请根据以下用户讨论内容，用中文总结：
注意：我给你提供的数据是单独一个人的评论内容
评论内容如下：
${messages.join('\n')}
你需要帮我分析：
1. 讨论的核心主题是什么？
2. 主要观点有哪些？
3. 是否存在争议或分歧？
4. 整体情绪是正面、负面还是中性？
5. 是否急了？
请用简洁、结构化的方式回答，不要超过200字。
不允许使用markdown格式
`;

    // 调用火山引擎大模型
    const response = await fetch('https://ark.cn-beijing.volces.com/api/v3/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer 1ace1c56-8da9-4f78-a50d-8f361f72051b' // 👈 替换为你的 API Key
      },
      body: JSON.stringify({
        model: "doubao-seed-1-6-flash-250828",
        messages: [{ role: "user", content: prompt }],
        thinking: { type: "disabled" }
      })
    });

    const result = await response.json();
    
    if (result.error) {
      throw new Error(result.error.message || '大模型调用失败');
    }

    const analysis = result.choices[0].message.content;
    res.json({ analysis });

  } catch (err) {
    console.error('Topic analysis error:', err);
    res.status(500).json({ error: '分析失败，请稍后重试' });
  }
});


// 1. 保存分析结果，返回分享ID
app.post('/api/share', (req, res) => {
  try {
    const { data } = req.body;
    if (!data) {
      return res.status(400).json({ error: '缺少数据' });
    }

    // 生成短ID（6位随机字符串）
    const shareId = Math.random().toString(36).substring(2, 8);
    shareStore.set(shareId, data);

    // 5分钟后自动删除（避免内存泄漏）
  // 保存 24 小时
  setTimeout(() => {
    shareStore.delete(shareId);
  }, 24 * 60 * 60 * 1000);

    res.json({ shareId });
  } catch (err) {
    console.error('Share save error:', err);
    res.status(500).json({ error: '保存失败' });
  }
});

// 2. 通过ID获取分析结果
app.get('/api/share/:id', (req, res) => {
  const { id } = req.params;
  const data = shareStore.get(id);
  
  if (data) {
    res.json(data);
  } else {
    res.status(404).json({ error: '分享已过期或不存在' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});