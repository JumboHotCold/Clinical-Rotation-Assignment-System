import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User as UserIcon, Activity, CalendarDays, PlusCircle, AlertTriangle } from 'lucide-react';
import api from '../api';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('assignments');
  const navigate = useNavigate();

  // Data state
  const [students, setStudents] = useState([]);
  const [areas, setAreas] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // Form state
  const [newStudent, setNewStudent] = useState({ student_id_number: '', first_name: '', last_name: '', program: 'BS Nursing', year_level: '3rd Year', contact_email: '', contact_phone: '', password: 'password123' });
  const [newArea, setNewArea] = useState({ name: '', max_capacity: 1 });
  const [newAssignment, setNewAssignment] = useState({ student_id: '', area_id: '', start_date: '', end_date: '', shift_type: 'Morning' });

  // UI state
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDashboardData = async () => {
    try {
      const [stRes, arRes, asRes] = await Promise.all([
        api.get('/students/'),
        api.get('/areas/'),
        api.get('/assignments/')
      ]);
      setStudents(stRes.data);
      setAreas(arRes.data);
      setAssignments(asRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.post('/students/', newStudent);
      setSuccess('Student created successfully');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create student');
    }
  };

  const handleCreateArea = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.post('/areas/', newArea);
      setSuccess('Area created successfully');
      fetchDashboardData();
    } catch (err) {
      setError('Failed to create area');
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.post('/assignments/', newAssignment);
      setSuccess('Assignment created successfully! Conflict check passed.');
      fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create assignment');
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--deep-pink)' }}>
          <Activity /> Admin Control Panel
        </h1>
        <button onClick={handleLogout} className="btn-primary" style={{ backgroundColor: '#ff4d4d' }}>
          <LogOut size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }}/> Logout
        </button>
      </header>

      {error && <div className="alert-error"><AlertTriangle size={18} style={{ verticalAlign: 'middle' }}/> {error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="tabs">
        <div className={`tab ${activeTab === 'assignments' ? 'active' : ''}`} onClick={() => setActiveTab('assignments')}>
          <CalendarDays size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Assignments
        </div>
        <div className={`tab ${activeTab === 'students' ? 'active' : ''}`} onClick={() => setActiveTab('students')}>
          <UserIcon size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Manage Students
        </div>
        <div className={`tab ${activeTab === 'areas' ? 'active' : ''}`} onClick={() => setActiveTab('areas')}>
          <Activity size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Clinical Areas
        </div>
      </div>

      <div className="card">
        {activeTab === 'assignments' && (
          <div>
            <h2>Create New Rotation Assignment</h2>
            <form onSubmit={handleCreateAssignment} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '16px', alignItems: 'end', marginBottom: '32px' }}>
              <div>
                <label className="label">Student</label>
                <select className="input-field" style={{ marginBottom: 0 }} required value={newAssignment.student_id} onChange={e => setNewAssignment({...newAssignment, student_id: e.target.value})}>
                  <option value="">Select Student...</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.student_id_number})</option>)}
                </select>
              </div>
              <div>
                <label className="label">Clinical Area</label>
                <select className="input-field" style={{ marginBottom: 0 }} required value={newAssignment.area_id} onChange={e => setNewAssignment({...newAssignment, area_id: e.target.value})}>
                  <option value="">Select Area...</option>
                  {areas.map(a => <option key={a.id} value={a.id}>{a.name} (Cap: {a.max_capacity})</option>)}
                </select>
              </div>
              <div>
                <label className="label">Start Date</label>
                <input type="date" className="input-field" style={{ marginBottom: 0 }} required value={newAssignment.start_date} onChange={e => setNewAssignment({...newAssignment, start_date: e.target.value})} />
              </div>
              <div>
                <label className="label">End Date</label>
                <input type="date" className="input-field" style={{ marginBottom: 0 }} required value={newAssignment.end_date} onChange={e => setNewAssignment({...newAssignment, end_date: e.target.value})} />
              </div>
              <div>
                <label className="label">Shift Type</label>
                <select className="input-field" style={{ marginBottom: 0 }} value={newAssignment.shift_type} onChange={e => setNewAssignment({...newAssignment, shift_type: e.target.value})}>
                  <option>Morning</option>
                  <option>Afternoon</option>
                  <option>Night</option>
                </select>
              </div>
              <button type="submit" className="btn-primary" style={{ marginBottom: 0 }}><PlusCircle size={16} /> Assign</button>
            </form>

            <h3 style={{ marginTop: '32px' }}>Active Rotation Schedule</h3>
            <table>
              <thead><tr><th>Student</th><th>Area</th><th>Dates</th><th>Shift</th><th>Status</th></tr></thead>
              <tbody>
                {assignments.map(a => (
                  <tr key={a.id}>
                    <td>{a.student?.first_name} {a.student?.last_name}</td>
                    <td>{a.area?.name}</td>
                    <td>{a.start_date} to {a.end_date}</td>
                    <td>{a.shift_type}</td>
                    <td><span style={{ background: '#e8f5e9', color: '#2e7d32', padding: '4px 8px', borderRadius: '12px', fontSize: '0.85em' }}>{a.status}</span></td>
                  </tr>
                ))}
                {assignments.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center' }}>No assignments found</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {/* Similar logic for students and areas tabs would go here */}
      </div>
    </div>
  );
}
