import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Sparkles } from 'lucide-react';
import { useAuth } from '../AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setLoading(true); setError('');
    try { await login(email, password); navigate('/', { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  return <div className="login-page"><div className="login-decoration decor-one"/><div className="login-decoration decor-two"/><div className="login-card"><div className="login-brand"><span className="admin-logo"><Sparkles size={20}/></span><div><strong>Growth System</strong><small>Administrator workspace</small></div></div><div className="login-heading"><span className="login-icon"><LockKeyhole size={20}/></span><span className="section-mini-label">PRIVATE ACCESS</span><h1>Welcome back.</h1><p>Sign in to manage your business workspace.</p></div>{error && <div className="notice error">{error}</div>}<form onSubmit={submit}><label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="username" required/></label><label>Password<div className="password-wrap"><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required/><button type="button" onClick={() => setShowPassword(v => !v)} aria-label="Show or hide password">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label><button className="primary-button login-submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in securely'} <ArrowRight size={17}/></button></form><div className="login-foot"><LockKeyhole size={14}/> Access is limited to invited team members.</div></div><div className="login-copyright">© {new Date().getFullYear()} Local Business Growth System</div></div>;
}
