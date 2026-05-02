import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Rocket } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import Spinner from '../../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', padding: 24, position: 'relative', overflow: 'hidden'
    }}>
      {/* Animated Background Orbs */}
      <div style={{ position: 'absolute', width: '60vw', height: '60vw', borderRadius: '50%', top: '-20%', right: '-20%', background: 'radial-gradient(circle, rgba(249,115,22,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', width: '50vw', height: '50vw', borderRadius: '50%', bottom: '-10%', left: '-10%', background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="glass-card" style={{
        width: '100%', maxWidth: 480, padding: '48px 40px', position: 'relative', zIndex: 1,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 52, height: 52, background: 'linear-gradient(135deg, var(--accent), var(--accent-hover))',
            borderRadius: 16, margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 800, fontSize: 26, color: '#fff', fontFamily: 'var(--font-display)',
            boxShadow: '0 0 32px var(--accent-glow)',
          }}>T</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 8, letterSpacing: '-0.5px' }}>
            Create your account
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            Join TeamSync and start collaborating instantly
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="input-group">
            <label htmlFor="reg-name">Full name</label>
            <div className="relative">
              <User size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input id="reg-name" type="text" className="input-field" placeholder="Jane Smith" style={{ paddingLeft: 44 }} required {...field('name')} autoComplete="name" />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="reg-email">Email address</label>
            <div className="relative">
              <Mail size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input id="reg-email" type="email" className="input-field" placeholder="you@company.com" style={{ paddingLeft: 44 }} required {...field('email')} autoComplete="email" />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="reg-password">Password</label>
            <div className="relative">
              <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="reg-password" className="input-field" type={showPw ? 'text' : 'password'}
                placeholder="Min. 6 characters" style={{ paddingLeft: 44, paddingRight: 44 }}
                required {...field('password')} autoComplete="new-password"
              />
              <button type="button" onClick={() => setShowPw((s) => !s)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="reg-confirm">Confirm password</label>
            <div className="relative">
              <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input id="reg-confirm" className="input-field" type={showPw ? 'text' : 'password'}
                placeholder="Repeat password" style={{ paddingLeft: 44 }}
                required {...field('confirm')} autoComplete="new-password" />
            </div>
          </div>

          <button
            type="submit" className="btn btn-primary w-full" disabled={loading}
            style={{ justifyContent: 'center', marginTop: 12, padding: '12px 20px', fontSize: '1rem' }}
          >
            {loading ? <Spinner size={20} /> : <><Rocket size={18} /> Create account</>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 32, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
