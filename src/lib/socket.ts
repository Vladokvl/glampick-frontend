import { io, Socket } from 'socket.io-client';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:5000';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(WS_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });
  }
  return socket;
}

export function joinLocationRoom(locationId: string) {
  const s = getSocket();
  s.emit('joinLocation', locationId);
}

export function leaveLocationRoom(locationId: string) {
  const s = getSocket();
  s.emit('leaveLocation', locationId);
}
