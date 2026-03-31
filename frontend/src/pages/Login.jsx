import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';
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
    
    try {
      // For OAuth2 password request form, we need URL encoding
      const response = await api.post('/token', {
        username,
        password,
        role: "not_used_here" // Placeholder for schema
      });

      const { access_token, role, user_id } = response.data;
      
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', role);
      localStorage.setItem('user_id', user_id);
      
      if (role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
    } catch (err) {
      setError('Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-center">
      <div className="card" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
          <Activity size={48} color="var(--deep-pink)" />
        </div>
        <h2 style={{ marginBottom: '8px' }}>Clinical Rotation System</h2>
        <p style={{ color: 'var(--text-light)', marginBottom: '24px' }}>Sign in to continue</p>
        
        {error && <div className="alert-error">{error}</div>}
        
        <form onSubmit={handleLogin}>
          <div style={{ textAlign: 'left' }}>
            <label className="label">Username / Student ID</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="admin or NURS-2023-..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div style={{ textAlign: 'left' }}>
            <label className="label">Password</label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        
        <div style={{ marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-light)' }}>
          <p>Demo Admin: admin / admin123</p>
          <p>Demo Student: 2023-001 / password123</p>
        </div>
      </div>
    </div>
  );
}
