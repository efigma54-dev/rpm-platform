import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface RealtimeMessage {
  type: 'appointment' | 'vital' | 'alert' | 'user' | 'system' | 'heartbeat';
  action: 'created' | 'updated' | 'deleted';
  data: any;
  timestamp: string;
  user_id?: string;
}

interface RealtimeContextType {
  isConnected: boolean;
  messages: RealtimeMessage[];
  sendMessage: (message: any) => void;
  lastMessage: RealtimeMessage | null;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<RealtimeMessage[]>([]);
  const [lastMessage, setLastMessage] = useState<RealtimeMessage | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);

  useEffect(() => {
    // WebSocket connection for real-time updates
    const connectWebSocket = () => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = '127.0.0.1:8000'; // Backend server address
        const wsUrl = `${protocol}//${host}/api/monitoring/ws`;

        console.log(`Connecting to WebSocket: ${wsUrl}`);
        const socket = new WebSocket(wsUrl);

        socket.onopen = () => {
          setIsConnected(true);
          console.log('✅ WebSocket connected');

          // Start heartbeat interval
          const heartbeat = setInterval(() => {
            if (socket.readyState === WebSocket.OPEN) {
              socket.send('ping');
            }
          }, 25000); // Every 25 seconds

          (socket as any)._heartbeat = heartbeat;
        };

        socket.onmessage = (event: MessageEvent) => {
          try {
            const message: RealtimeMessage = JSON.parse(event.data);

            // Ignore heartbeat responses for message history
            if (message.type === 'heartbeat') return;

            setMessages(prev => [...prev, message]);
            setLastMessage(message);
          } catch (error) {
            // Might be a plain string heartbeat
            if (event.data === 'heartbeat' || event.data === 'pong') return;
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        socket.onclose = () => {
          setIsConnected(false);
          console.log('❌ WebSocket disconnected');

          if ((socket as any)._heartbeat) {
            clearInterval((socket as any)._heartbeat);
          }

          // Attempt to reconnect after 3 seconds
          setTimeout(connectWebSocket, 3000);
        };

        socket.onerror = (error: Event) => {
          console.error('WebSocket error:', error);
          socket.close();
        };

        setWs(socket);
      } catch (error) {
        console.error('WebSocket connection failed:', error);
        setTimeout(connectWebSocket, 5000);
      }
    };

    connectWebSocket();

    return () => {
      if (ws) ws.close();
    };
  }, []);

  const sendMessage = (message: any) => {
    if (ws && isConnected) {
      ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected');
    }
  };

  const value: RealtimeContextType = {
    isConnected,
    messages,
    sendMessage,
    lastMessage,
  };

  return React.createElement(RealtimeContext.Provider, { value }, children);
}

export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (context === undefined) {
    throw new Error('useRealtime must be used within a RealtimeProvider');
  }
  return context;
}
