'use client';
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export interface FeedMessage {
  id:              number;
  session_id:      number;
  translated_text: string;
  is_shortcut:     boolean;
  created_at:      string;
}

export function useRealtimeFeed() {
  const [messages, setMessages] = useState<FeedMessage[]>([]);
  const [latest,   setLatest]   = useState<FeedMessage | null>(null);

  useEffect(() => {
    const socket = io('http://localhost:3000');

    socket.on('new_message', (msg: FeedMessage) => {
      setMessages(prev => [msg, ...prev]);
      setLatest(msg);
    });

    return () => { socket.disconnect(); };
  }, []);

  const clearLog = () => setMessages([]);

  return { messages, latest, clearLog };
}
