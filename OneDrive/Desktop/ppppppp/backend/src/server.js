import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';

import connectDB from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import quizResponseRoutes from './routes/quizResponseRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '16mb' }));
app.use(express.urlencoded({ limit: '16mb', extended: true }));

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/quiz-responses', quizResponseRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date(),
  });
});

// WebSocket events for real-time collaboration
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Discussion updates
  socket.on('discussion:new-reply', (data) => {
    io.emit('discussion:reply-added', data);
  });

  // Quiz live updates
  socket.on('quiz:answer-submitted', (data) => {
    io.emit('quiz:answer-received', data);
  });

  // Challenge updates
  socket.on('challenge:score-update', (data) => {
    io.emit('challenge:leaderboard-update', data);
  });

  // Notifications
  socket.on('notification:send', (data) => {
    io.emit('notification:received', data);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || [],
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════╗
  ║  🚀 Placement Prep Backend Server Running     ║
  ║  📍 Port: ${PORT}                             ║
  ║  🔗 Environment: ${process.env.NODE_ENV || 'development'}     ║
  ║  📊 MongoDB: Connected                        ║
  ╚═══════════════════════════════════════════════╝
  `);
});

export { io };
