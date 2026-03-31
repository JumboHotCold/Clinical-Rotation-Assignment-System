import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Activity, CalendarDays, MapPin } from 'lucide-react';
import api from '../api';

export default function StudentDashboard() {
  const [assignments, setAssignments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyAssignments = async () => {
      try {
        const res = await api.get('/assignments/');
        // In a strictly secure app, the backend would filter by user_id
        // For this demo, we can just grab all and filter frontend
        // Currently, our basic auth returns user_id in local storage!
        const my_user_id = localStorage.getItem('user_id');
        
        // Wait, the backend currently returns ALL assignments, 
        // We really should filter it. Let's filter manually:
        const myStRes = await api.get('/students/');
        const myStudent = myStRes.data.find(s => s.user_id.toString() === my_user_id);
        
        if (myStudent) {
           setAssignments(res.data.filter(a => a.student_id === myStudent.id));
        }

      } catch (err) {
        console.error(err);
      }
    };
    fetchMyAssignments();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--deep-pink)' }}>
          <Activity /> My Clinical Rotations
        </h1>
        <button onClick={handleLogout} className="btn-primary" style={{ backgroundColor: '#ff4d4d' }}>
          <LogOut size={16} /> Logout
        </button>
      </header>

      <div className="card">
        <h2>Active Assignments</h2>
        {assignments.length === 0 ? (
          <p style={{ color: 'var(--text-light)' }}>You have no active rotation assignments at this time.</p>
        ) : (
          <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
            {assignments.map(a => (
              <div key={a.id} style={{ border: '2px solid var(--primary-pink)', borderRadius: '12px', padding: '16px', background: 'var(--gray-bg)' }}>
                <h3 style={{ margin: '0 0 12px 0', color: 'var(--deep-pink)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={18} /> {a.area?.name}
                </h3>
                <p style={{ margin: '4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CalendarDays size={16} color="var(--text-light)" /> {a.start_date} to {a.end_date}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', borderTop: '1px solid #fee1e8', paddingTop: '16px' }}>
                  <span style={{ fontWeight: 600 }}>Shift: {a.shift_type}</span>
                  <span style={{ background: '#e8f5e9', color: '#2e7d32', padding: '4px 12px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600 }}>{a.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
