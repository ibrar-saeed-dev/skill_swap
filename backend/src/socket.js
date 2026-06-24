const { Server } = require('socket.io');
const { checkThreadAccess } = require('./utils/threadAccess');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join_thread', async ({ threadType, threadId, userId }) => {
      try {
        if (!threadType || !threadId || !userId) {
          return socket.emit('join_error', { error: 'Missing parameters' });
        }
        
        const hasAccess = await checkThreadAccess(threadType, threadId, userId);
        if (!hasAccess) {
          return socket.emit('join_error', { error: 'Unauthorized to join this thread' });
        }

        const roomName = `${threadType}_${threadId}`;
        socket.join(roomName);
        console.log(`Socket ${socket.id} joined room ${roomName}`);
        socket.emit('joined', { room: roomName });
      } catch (err) {
        socket.emit('join_error', { error: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
};

const getIo = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

module.exports = { initSocket, getIo };
