import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, AlertCircle } from 'lucide-react';
import api from '../api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Pre-validation for students (C- prefix or Email)
    const isEmail = username.includes('@');
    if (username !== 'admin' && !username.startsWith('C-') && !isEmail) {
      setError('Enter your Student ID (C-XXXX) or Email Address');
      setLoading(false);
      return;
    }
    
    try {
      const response = await api.post('/auth/token', {
        username,
        password,
        role: "not_used_here"
      });

      const { access_token, role, user_id, must_change_password } = response.data;
      
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', role);
      localStorage.setItem('user_id', user_id);
      localStorage.setItem('must_change_password', must_change_password);
      
      if (role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setError('Invalid username or password');
      } else {
        setError('An unexpected error occurred. Is the server running?');
      }
    } finally {
      setLoading(false);
    }
  };

  const isInvalidFormat = username !== '' && username !== 'admin' && !username.startsWith('C-') && !username.includes('@');

  return (
    <div className="flex-center">
      <div className="card card-hover" style={{ maxWidth: '420px', width: '100%', textAlign: 'center', padding: '40px 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
          <div style={{ background: 'var(--primary-gradient)', padding: '16px', borderRadius: '50%', boxShadow: '0 8px 24px rgba(255, 182, 193, 0.5)' }}>
            <Stethoscope size={36} color="white" />
          </div>
        </div>
        <h2 style={{ marginBottom: '8px', fontSize: '1.75rem', fontWeight: '700' }}>Welcome Back</h2>
        <p style={{ color: 'var(--text-light)', marginBottom: '32px', fontSize: '0.95rem' }}>Clinical Rotation Management</p>
        
        {error && (
          <div className="alert alert-error" style={{ fontSize: '0.9rem', textAlign: 'left' }}>
            <AlertCircle size={18} /> {error}
          </div>
        )}
        
        <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: '16px' }}>
            <label className="label">Username or Student ID</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. C-2023-001 or admin"
              value={username}
              onChange={(e) => {
                let val = e.target.value;
                if (val.toLowerCase().startsWith('c') && !val.includes('@')) {
                  val = val.toUpperCase();
                } else if (val === 'admin') {
                  val = val.toLowerCase();
                }
                setUsername(val);
                setError('');
              }}
              style={{ 
                borderColor: isInvalidFormat ? '#FFB6C1' : '',
                marginBottom: isInvalidFormat ? '4px' : '20px'
              }}
              required
            />
            {isInvalidFormat && (
              <span style={{ color: '#D32F2F', fontSize: '0.8rem', display: 'block', marginBottom: '16px' }}>
                Please enter a valid Student ID or Email
              </span>
            )}
          </div>
          
          <div style={{ marginBottom: '24px' }}>
            <label className="label">Password</label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In to Portal'}
          </button>
        </form>
        
      </div>
    </div>
  );
}
