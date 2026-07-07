import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function useSocket() {
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!user?._id) return undefined;

    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socket.emit('join', user._id);

    socket.on('notification', (data) => {
      toast({ title: data.title, description: data.message, variant: 'default' });
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id]);
}
