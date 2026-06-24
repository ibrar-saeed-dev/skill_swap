import io from 'socket.io-client';
import { API_BASE_URL } from './client';

let socket = null;

export const getSocket = () => {
  if (!socket) {
    // Socket.io needs the host port without the REST /api path
    const socketUrl = API_BASE_URL.replace('/api', '');
    socket = io(socketUrl, {
      transports: ['websocket'],
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
