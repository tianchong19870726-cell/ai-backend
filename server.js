// server.js - 后端入口文件
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const aiRoutes = require('./routes/ai');
const healthRoutes = require('./routes/health');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, { ip: req.ip });
  next();
});

// 限流配置（防止滥用）
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 每个IP最多100次请求
  message: {
    code: 429,
    message: '请求过于频繁，请稍后再试'
  }
});

app.use('/api/', limiter);

// 路由
app.use('/api/ai', aiRoutes);
app.use('/api/health', healthRoutes);

// 错误处理
app.use((err, req, res, next) => {
  logger.error('Server error:', err);
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 启动服务器
app.listen(PORT, () => {
  logger.info(`AI后端服务启动成功，监听端口：${PORT}`);
  console.log(`✅ AI后端服务启动成功，地址：http://localhost:${PORT}`);
});

module.exports = app;
