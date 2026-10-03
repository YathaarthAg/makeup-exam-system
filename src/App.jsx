import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import StudentDashboard from './components/StudentDashBoard';
import FacultyDashboard from './components/FacultyDashboard';
import ExamCellDashboard from './components/ExamCellDashboard';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);
  
  // Load applications from localStorage, or start empty
  const [applications, setApplications] = useState(() => {
    const saved = localStorage.getItem('mock_applications');
    return saved ? JSON.parse(saved) : [];
  });

  // Save to localStorage every time applications change
  useEffect(() => {
    localStorage.setItem('mock_applications', JSON.stringify(applications));
  }, [applications]);

  const [exams] = useState([
    { id: 'EXM501', courseCode: 'CSE201', name: 'Data Structures' }
  ]);
  const [slots] = useState([
    { id: 'S12', date: '2026-09-21', time: '10:00 AM', room: 'LH-2', available: true }
  ]);

  const handleLogout = () => setUser(null);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #ccc', paddingBottom: '10px', marginBottom: '20px' }}>
        <h2>Make-Up Examination Management System</h2>
        {user && (
          <div>
            <strong>{user.name}</strong> ({user.role}) 
            <button onClick={handleLogout} style={{ marginLeft: '10px' }}>Logout</button>
          </div>
        )}
      </header>

      {!user && <Login onLogin={setUser} />}
      {user?.role === 'Student' && (
        <StudentDashboard user={user} exams={exams} applications={applications} setApplications={setApplications} />
      )}
      {user?.role === 'Faculty' && (
        <FacultyDashboard applications={applications} setApplications={setApplications} />
      )}
      {user?.role === 'Examination Cell' && (
        <ExamCellDashboard applications={applications} setApplications={setApplications} slots={slots} />
      )}
    </div>
  );
}