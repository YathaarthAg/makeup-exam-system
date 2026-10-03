import React, { useState } from 'react';

export default function StudentDashboard({ user, exams, applications, setApplications }) {
  const [selectedExam, setSelectedExam] = useState('');
  const [reason, setReason] = useState('');

  const myApplications = applications.filter(app => app.studentId === user.id);

  const handleSubmit = (e) => {
      e.preventDefault();
      if (!selectedExam || !reason) return alert("Please fill all fields.");

      // Validation: Check if student already applied for this specific exam
      const existingApp = myApplications.find(app => app.examId === selectedExam);
      
      if (existingApp) {
        if (existingApp.status === 'Rejected') {
          return alert("Your application for this exam was already rejected. You cannot reapply.");
        }
        return alert("You already have an active application for this exam.");
      }
      
      const newApp = {
        id: `APP${Math.floor(Math.random() * 10000)}`,
        studentId: user.id,
        examId: selectedExam,
        reason,
        status: 'Submitted',
        comment: 'Pending review',
        slot: null
      };
      
      setApplications([...applications, newApp]);
      setSelectedExam('');
      setReason('');
    };

  return (
    <div>
      <h3>Student Dashboard</h3>
      
      <div style={{ border: '1px solid #ccc', padding: '15px', marginBottom: '20px' }}>
        <h4>Submit Application</h4>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '400px' }}>
          <select value={selectedExam} onChange={(e) => setSelectedExam(e.target.value)}>
            <option value="">-- Select Examination --</option>
            {exams.map(ex => <option key={ex.id} value={ex.id}>{ex.courseCode} - {ex.name}</option>)}
          </select>
          <textarea placeholder="Reason for missing exam (e.g., Medical)" value={reason} onChange={(e) => setReason(e.target.value)} rows="3" />
          <button type="submit">Submit Application</button>
        </form>
      </div>

      <h4>My Applications</h4>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>App ID</th>
            <th>Exam ID</th>
            <th>Status</th>
            <th>Faculty Remarks</th>
            <th>Schedule</th>
          </tr>
        </thead>
        <tbody>
          {myApplications.map(app => (
            <tr key={app.id}>
              <td>{app.id}</td>
              <td>{app.examId}</td>
              <td>
                <strong style={{ 
                  color: app.status === 'Rejected' ? 'red' : app.status === 'Approved' ? 'green' : 'black' 
                }}>
                  {app.status}
                </strong>
              </td>
              <td>{app.comment || '-'}</td>
              <td>
                {app.status === 'Rejected' 
                  ? 'N/A' 
                  : (app.slot ? `${app.slot.date} @ ${app.slot.time} (${app.slot.room})` : 'Pending')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}