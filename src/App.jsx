import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import StudentDashboard from './components/StudentDashBoard';
import FacultyDashboard from './components/FacultyDashboard';
import ExamCellDashboard from './components/ExamCellDashboard';
import { initialDB } from './data/dbSeed';
import './App.css';

function loadTable(tableName) {
  const saved = localStorage.getItem(tableName);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(tableName, JSON.stringify(initialDB[tableName]));
  return initialDB[tableName];
}

export default function App() {
  const [user, setUser] = useState(null);

  const [users] = useState(() => loadTable('users'));
  const [students] = useState(() => loadTable('students'));
  const [facultyList] = useState(() => loadTable('faculty'));
  const [examCellUsers] = useState(() => loadTable('exam_cell_users'));
  const [examinations] = useState(() => loadTable('examinations'));
  const [eligibilityCriteria] = useState(() => loadTable('eligibility_criteria'));

  const [applications, setApplications] = useState(() => loadTable('makeup_applications'));
  const [reviews, setReviews] = useState(() => loadTable('faculty_reviews'));
  const [criteriaResults, setCriteriaResults] = useState(() => loadTable('review_criteria_results'));
  const [slots, setSlots] = useState(() => loadTable('examination_slots'));
  const [schedules, setSchedules] = useState(() => loadTable('examination_schedules'));
  const [statusRecords, setStatusRecords] = useState(() => loadTable('status_records'));
  const [userSessions, setUserSessions] = useState(() => loadTable('user_sessions'));
  const [auditLogs, setAuditLogs] = useState(() => loadTable('audit_logs'));

  useEffect(() => { localStorage.setItem('makeup_applications', JSON.stringify(applications)); }, [applications]);
  useEffect(() => { localStorage.setItem('faculty_reviews', JSON.stringify(reviews)); }, [reviews]);
  useEffect(() => { localStorage.setItem('review_criteria_results', JSON.stringify(criteriaResults)); }, [criteriaResults]);
  useEffect(() => { localStorage.setItem('examination_slots', JSON.stringify(slots)); }, [slots]);
  useEffect(() => { localStorage.setItem('examination_schedules', JSON.stringify(schedules)); }, [schedules]);
  useEffect(() => { localStorage.setItem('status_records', JSON.stringify(statusRecords)); }, [statusRecords]);
  useEffect(() => { localStorage.setItem('user_sessions', JSON.stringify(userSessions)); }, [userSessions]);
  useEffect(() => { localStorage.setItem('audit_logs', JSON.stringify(auditLogs)); }, [auditLogs]);

  const handleLogin = (loggedInUser) => {
    const now = new Date();
    const expires = new Date(now.getTime() + 60 * 60 * 1000);
    const sessionRow = {
      token_hash: `sess_${loggedInUser.user_id}_${now.getTime()}`,
      user_id: loggedInUser.user_id,
      created_at: now.toISOString(),
      expires_at: expires.toISOString()
    };
    setUserSessions([sessionRow]);
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUserSessions([]);
    setUser(null);
  };

  const roleDisplay = {
    STUDENT: 'Student',
    FACULTY: 'Faculty',
    EXAM_CELL: 'Examination Cell'
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #ccc', paddingBottom: '10px', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>Make-Up Examination Management System</h2>
        {user && (
          <div>
            <strong>{user.name}</strong> ({roleDisplay[user.role]})
            <button onClick={handleLogout} style={{ marginLeft: '10px' }}>Logout</button>
          </div>
        )}
      </header>

      {!user && (
        <Login
          users={users}
          students={students}
          facultyList={facultyList}
          examCellUsers={examCellUsers}
          onLogin={handleLogin}
        />
      )}

      {user?.role === 'STUDENT' && (
        <StudentDashboard
          user={user}
          students={students}
          examinations={examinations}
          applications={applications}
          setApplications={setApplications}
          reviews={reviews}
          schedules={schedules}
          slots={slots}
          statusRecords={statusRecords}
          setStatusRecords={setStatusRecords}
          auditLogs={auditLogs}
          setAuditLogs={setAuditLogs}
        />
      )}

      {user?.role === 'FACULTY' && (
        <FacultyDashboard
          user={user}
          facultyList={facultyList}
          students={students}
          eligibilityCriteria={eligibilityCriteria}
          applications={applications}
          setApplications={setApplications}
          reviews={reviews}
          setReviews={setReviews}
          criteriaResults={criteriaResults}
          setCriteriaResults={setCriteriaResults}
          statusRecords={statusRecords}
          setStatusRecords={setStatusRecords}
          auditLogs={auditLogs}
          setAuditLogs={setAuditLogs}
        />
      )}

      {user?.role === 'EXAM_CELL' && (
        <ExamCellDashboard
          user={user}
          examCellUsers={examCellUsers}
          students={students}
          applications={applications}
          setApplications={setApplications}
          slots={slots}
          setSlots={setSlots}
          schedules={schedules}
          setSchedules={setSchedules}
          statusRecords={statusRecords}
          setStatusRecords={setStatusRecords}
          auditLogs={auditLogs}
          setAuditLogs={setAuditLogs}
        />
      )}
    </div>
  );
}