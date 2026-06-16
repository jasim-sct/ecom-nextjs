'use client';

import React, { useState, useEffect } from 'react';
import { Send, Search } from 'lucide-react';
import Button from '@/components/ui/Button/Button';

interface Conversation {
  id: string;
  name: string;
  lastMsg: string;
  active: boolean;
  unread: boolean;
}

interface Message {
  sender: string;
  text: string;
  time: string;
}

export default function VendorMessagesChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [activeConv, setActiveConv] = useState('c1');
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/vendor/messages');
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations);
        setMessages(data.messages);
        if (data.conversations.length > 0) {
          setActiveConv(data.conversations[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to load chat messages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSend = async () => {
    if (!inputVal.trim()) return;

    try {
      const res = await fetch('/api/vendor/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activeConv,
          text: inputVal
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => ({
          ...prev,
          [activeConv]: data.messages
        }));
        setConversations(data.conversations);
        setInputVal('');
      } else {
        alert('Failed to send message');
      }
    } catch (error) {
      alert('Network error while sending message');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-6)', padding: 'var(--sp-4)', fontFamily: 'var(--font-family)' }}>
        <div style={{ height: '32px', width: '240px', backgroundColor: '#E9EBF0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
        <div style={{ height: '300px', backgroundColor: '#E9EBF0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  const currentChatUser = conversations.find((c) => c.id === activeConv);

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '280px 1fr',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      height: 'calc(100vh - 200px)',
      backgroundColor: '#FFFFFF',
      overflow: 'hidden',
      fontFamily: 'var(--font-family)'
    }}>
      {/* Left sidebar chats list */}
      <div style={{ borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: 'var(--sp-4)', borderBottom: '1px solid var(--border-color)' }}>
          <h4 style={{ margin: '0 0 var(--sp-2) 0', fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>Conversations</h4>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Search chat users..."
              style={{
                width: '100%',
                padding: '6px 12px 6px 28px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                fontSize: 'var(--fs-xs)',
                outline: 'none',
                backgroundColor: 'var(--bg-secondary)'
              }}
            />
            <Search size={12} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => {
                setActiveConv(c.id);
                setConversations(prev => prev.map(item => item.id === c.id ? { ...item, unread: false } : item));
              }}
              style={{
                padding: 'var(--sp-4)',
                borderBottom: '1px solid var(--border-color)',
                cursor: 'pointer',
                backgroundColor: c.id === activeConv ? 'var(--bg-secondary)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-muted)',
                color: 'var(--primary-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '11px'
              }}>
                {c.name ? c.name[0] : 'U'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold', color: 'var(--text-primary)' }}>{c.name}</span>
                  {c.unread && (
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--primary-color)' }} />
                  )}
                </div>
                <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.lastMsg}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right chat interface */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Chat header */}
        <div style={{ padding: 'var(--sp-4)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--primary-muted)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11px' }}>
            {currentChatUser?.name ? currentChatUser.name[0] : 'U'}
          </div>
          <span style={{ fontSize: 'var(--fs-xs)', fontWeight: 'bold' }}>
            {currentChatUser?.name || 'Chat User'}
          </span>
        </div>

        {/* Message bubble stream */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--sp-4)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          {messages[activeConv]?.map((msg, idx) => {
            const isMe = msg.sender === 'You';
            return (
              <div key={idx} style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                backgroundColor: isMe ? 'var(--primary-color)' : 'var(--bg-secondary)',
                color: isMe ? '#FFFFFF' : 'var(--text-primary)',
                padding: '8px 14px',
                borderRadius: isMe ? '12px 12px 0 12px' : '12px 12px 12px 0',
                maxWidth: '60%',
                fontSize: 'var(--fs-xs)',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
              }}>
                <span>{msg.text}</span>
                <span style={{ fontSize: '8px', opacity: 0.8, alignSelf: 'flex-end' }}>{msg.time}</span>
              </div>
            );
          })}
        </div>

        {/* Send prompt bar */}
        <div style={{ padding: 'var(--sp-4)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: 'var(--sp-2)' }}>
          <input
            type="text"
            placeholder="Type your response message here..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              fontSize: 'var(--fs-xs)',
              outline: 'none',
              backgroundColor: '#FFFFFF',
              color: 'var(--text-primary)'
            }}
          />
          <Button onClick={handleSend} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Send size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
}
