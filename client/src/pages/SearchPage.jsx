import { useState, useEffect, useMemo } from 'react';
import { Search, CheckSquare, MessageSquare, FileText, Clock } from 'lucide-react';
import TopBar from '../components/layout/TopBar';
import useTaskStore from '../store/taskStore';
import useChatStore from '../store/chatStore';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge';

export default function SearchPage() {
  const { tasks } = useTaskStore();
  const { messages } = useChatStore();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('all');

  const results = useMemo(() => {
    if (!query.trim()) return { tasks: [], messages: [], all: [] };

    const q = query.toLowerCase();
    const taskResults = tasks.filter(t => t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q)));
    const messageResults = messages.filter(m => m.content.toLowerCase().includes(q));

    return {
      tasks: taskResults,
      messages: messageResults,
      all: [...taskResults, ...messageResults]
    };
  }, [query, tasks, messages]);

  const tabs = [
    { id: 'all', label: 'All', count: results.all.length },
    { id: 'tasks', label: 'Tasks', count: results.tasks.length },
    { id: 'messages', label: 'Messages', count: results.messages.length }
  ];

  const activeResults = results[tab === 'all' ? 'all' : tab];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <TopBar title="Search" subtitle="Find tasks, messages and more" />

      <div style={{ padding: '24px 32px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Search Input */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ position: 'relative', marginBottom: 24 }}>
            <Search size={20} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input-field"
              placeholder="Search tasks, messages, files..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              style={{ paddingLeft: 48, fontSize: '1rem', height: 48 }}
            />
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)' }}>
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  padding: '12px 16px', fontWeight: 600, fontSize: '0.875rem',
                  color: tab === t.id ? 'var(--accent)' : 'var(--text-secondary)',
                  borderBottom: tab === t.id ? '2px solid var(--accent)' : 'none',
                  cursor: 'pointer', background: 'none', border: 'none',
                  transition: 'all var(--transition)'
                }}
              >
                {t.label} {t.count > 0 && <span style={{ color: 'var(--text-muted)', marginLeft: 4 }}>({t.count})</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {!query.trim() ? (
          <div className="empty-state" style={{ margin: 'auto' }}>
            <Search size={48} className="icon" />
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Start searching</h3>
            <p>Enter a query to find tasks, messages, and more</p>
          </div>
        ) : activeResults.length === 0 ? (
          <div className="empty-state" style={{ margin: 'auto' }}>
            <Search size={48} className="icon" />
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>No results found</h3>
            <p>Try adjusting your search query</p>
          </div>
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: 16 }}>
            {activeResults.map((item, idx) => {
              const isTask = item.status !== undefined;

              return (
                <div key={`${isTask ? 'task' : 'message'}-${item.id}`} className="glass-card" style={{ padding: 16, marginBottom: 12, cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ marginTop: 2, color: 'var(--text-muted)' }}>
                      {isTask ? <CheckSquare size={18} /> : <MessageSquare size={18} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      {isTask ? (
                        <>
                          <h4 style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: 8 }}>{item.title}</h4>
                          {item.description && (
                            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                              {item.description}
                            </p>
                          )}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                            <StatusBadge status={item.status} />
                            <PriorityBadge priority={item.priority} />
                            {item.due_date && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                <Clock size={14} />
                                {new Date(item.due_date).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginBottom: 8 }}>
                            {item.content}
                          </p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            In <strong>#{item.channel_name}</strong> • {new Date(item.created_at).toLocaleDateString()}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
