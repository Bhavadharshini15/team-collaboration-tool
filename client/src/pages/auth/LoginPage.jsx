import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Zap } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex split-panel" style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Left — Branding Panel */}
      <div className="split-panel-brand relative" style={{
        flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '60px 80px', borderRight: '1px solid var(--border)', overflow: 'hidden',
        background: 'linear-gradient(135deg, #fff7ed, #ffedd5)',
      }}>
        {/* Animated Background Orbs */}
        <div style={{ position: 'absolute', width: '50vw', height: '50vw', borderRadius: '50%', top: '-20%', left: '-10%', background: 'radial-gradient(circle, rgba(249,115,22,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: '40vw', height: '40vw', borderRadius: '50%', bottom: '-10%', right: '-10%', background: 'radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 40 }}>
            <div style={{
              width: 48, height: 48, background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
              borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: 24, color: '#fff', fontFamily: 'var(--font-display)',
              boxShadow: '0 0 30px var(--accent-glow)',
            }}>T</div>
            <span style={{ fontWeight: 800, fontSize: 24, fontFamily: 'var(--font-display)' }}>TeamSync</span>
          </div>

          <h2 style={{
            fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 800, fontFamily: 'var(--font-display)',
            lineHeight: 1.15, marginBottom: 24,
            background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--accent) 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Ship faster,<br />together.
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', lineHeight: 1.7, maxWidth: 440 }}>
            Coordinate your team with real-time tasks, messaging, and visual workflows — all in one place.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 48 }}>
            {[
              { icon: '⚡', text: 'Real-time collaboration with Socket.io' },
              { icon: '📋', text: 'Kanban boards and task tracking' },
              { icon: '💬', text: 'Channels, DMs, threads & reactions' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)', fontSize: '1.25rem' }}>{item.icon}</div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', fontWeight: 500 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Form Panel */}
      <div className="split-panel-form" style={{
        width: '500px', display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '60px 56px', background: 'var(--bg-primary)',
      }}>
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 8 }}>
            Welcome back
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            Sign in to your TeamSync workspace
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="input-group">
            <label htmlFor="login-email">Email address</label>
            <div className="relative">
              <Mail size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="login-email" type="email" className="input-field" placeholder="you@company.com"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={{ paddingLeft: 44 }} required autoComplete="email"
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="login-password">Password</label>
            <div className="relative">
              <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="login-password" type={showPw ? 'text' : 'password'} className="input-field" placeholder="Your password"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                style={{ paddingLeft: 44, paddingRight: 44 }} required autoComplete="current-password"
              />
              <button
                type="button" onClick={() => setShowPw((s) => !s)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading} style={{ justifyContent: 'center', marginTop: 8, padding: '12px 20px', fontSize: '1rem' }}>
            {loading ? <Spinner size={20} /> : <><Zap size={18} /> Sign in</>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 32, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}
