import { useEffect, useState, useRef } from 'react';
import { Hash, Search, MoreVertical, Send, Smile, Paperclip } from 'lucide-react';
import useAuthStore from '../store/authStore';
import useChatStore from '../store/chatStore';
import api from '../lib/api';
import Avatar from '../components/ui/Avatar';

export default function MessagesPage() {
  const { user } = useAuthStore();
  const { channels, activeChannelId, messages, fetchChannels, setActiveChannel, loading } = useChatStore();
  const [content, setContent] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  useEffect(() => {
    // Scroll to bottom when messages update
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!content.trim() || !activeChannelId) return;

    try {
      await api.post('/messages', {
        channelId: activeChannelId,
        content: content.trim()
      });
      setContent('');
    } catch (err) {
      console.error('Failed to send message', err);
    }
  };

  const activeChannel = channels.find(c => c.id === activeChannelId);

  return (
    <div className="messages-layout" style={{ display: 'flex', height: '100%', background: 'var(--bg-primary)' }}>
      {/* Sidebar (Channels List) */}
      <div className="messages-sidebar" style={{
        width: 300, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column',
        background: 'var(--bg-secondary)', flexShrink: 0
      }}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border-subtle)' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 16 }}>Messages</h2>
          <div className="relative">
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input type="text" className="input-field" placeholder="Search channels..." style={{ paddingLeft: 36, padding: '8px 12px 8px 36px', fontSize: '0.8125rem' }} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, padding: '0 8px' }}>Channels</div>
          {channels.filter(c => c.type === 'public' || c.type === 'private').map(channel => (
            <button
              key={channel.id}
              onClick={() => setActiveChannel(channel.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 12px', borderRadius: 'var(--radius-sm)',
                background: activeChannelId === channel.id ? 'var(--bg-hover)' : 'transparent',
                color: activeChannelId === channel.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: activeChannelId === channel.id ? 600 : 500,
                transition: 'all var(--transition)'
              }}
            >
              <Hash size={16} style={{ color: activeChannelId === channel.id ? 'var(--accent)' : 'var(--text-muted)' }} />
              <span className="truncate">{channel.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="messages-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {activeChannel ? (
          <>
            {/* Header */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '20px 24px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)'
            }}>
              <div>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.125rem', fontWeight: 700 }}>
                  <Hash size={20} color="var(--text-muted)" /> {activeChannel.name}
                </h3>
                {activeChannel.description && (
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 2 }}>{activeChannel.description}</p>
                )}
              </div>
              <button className="btn btn-ghost btn-icon"><MoreVertical size={20} /></button>
            </div>

            {/* Messages List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
              ) : messages.length === 0 ? (
                <div className="empty-state" style={{ margin: 'auto' }}>
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const isMine = msg.sender_id === user?.id;
                  const showHeader = i === 0 || messages[i-1].sender_id !== msg.sender_id || new Date(msg.created_at) - new Date(messages[i-1].created_at) > 300000;
                  
                  return (
                    <div key={msg.id} style={{ display: 'flex', gap: 16, flexDirection: isMine ? 'row-reverse' : 'row' }}>
                      {showHeader ? (
                        <Avatar user={msg.sender} size={36} />
                      ) : (
                        <div style={{ width: 36 }} />
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMine ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                        {showHeader && (
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4, flexDirection: isMine ? 'row-reverse' : 'row' }}>
                            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{isMine ? 'You' : msg.sender?.name}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        )}
                        <div style={{
                          padding: '10px 16px', borderRadius: 'var(--radius)',
                          background: isMine ? 'var(--accent)' : 'var(--bg-secondary)',
                          color: isMine ? '#fff' : 'var(--text-primary)',
                          border: isMine ? 'none' : '1px solid var(--border)',
                          fontSize: '0.9375rem', lineHeight: 1.5,
                          borderTopLeftRadius: !isMine && showHeader ? 4 : 'var(--radius)',
                          borderTopRightRadius: isMine && showHeader ? 4 : 'var(--radius)',
                        }}>
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div style={{ padding: 24, borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
              <form onSubmit={handleSend} style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                <div style={{
                  flex: 1, display: 'flex', alignItems: 'flex-end', background: 'var(--bg-primary)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '8px 12px',
                  transition: 'border-color var(--transition)'
                }} className="focus-within:border-accent">
                  <button type="button" className="btn btn-ghost btn-icon" style={{ padding: 6, color: 'var(--text-muted)', marginBottom: 2 }}>
                    <Paperclip size={18} />
                  </button>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e);
                      }
                    }}
                    placeholder={`Message #${activeChannel.name}`}
                    style={{ flex: 1, minHeight: 24, maxHeight: 120, resize: 'none', padding: '8px 12px', fontSize: '0.9375rem' }}
                    rows={1}
                  />
                  <button type="button" className="btn btn-ghost btn-icon" style={{ padding: 6, color: 'var(--text-muted)', marginBottom: 2 }}>
                    <Smile size={18} />
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={!content.trim()}
                  style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: content.trim() ? 'var(--accent)' : 'var(--bg-tertiary)',
                    color: content.trim() ? '#fff' : 'var(--text-muted)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all var(--transition)', cursor: content.trim() ? 'pointer' : 'not-allowed',
                    border: 'none'
                  }}
                >
                  <Send size={18} style={{ marginLeft: 2 }} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="empty-state" style={{ margin: 'auto', border: 'none', background: 'transparent' }}>
            <MessageSquare size={48} className="icon" />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>No channel selected</h3>
            <p>Select a channel from the sidebar to start messaging.</p>
          </div>
        )}
      </div>
    </div>
  );
}
