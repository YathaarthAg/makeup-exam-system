import React, { useState } from 'react';

export default function FacultyDashboard({ applications, setApplications }) {
  const pendingApps = applications.filter(app => app.status === 'Submitted');
  
  // State for controlling the dialog box
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [activeAppId, setActiveAppId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const handleApprove = (appId) => {
    setApplications(applications.map(app => 
      app.id === appId ? { ...app, status: 'Approved', comment: 'Meets eligibility criteria' } : app
    ));
  };

  const openRejectModal = (appId) => {
    setActiveAppId(appId);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const confirmReject = () => {
    if (!rejectReason.trim()) return alert("A reason is required.");
    
    setApplications(applications.map(app => 
      app.id === activeAppId ? { ...app, status: 'Rejected', comment: rejectReason } : app
    ));
    setRejectModalOpen(false);
  };

  return (
    <div>
      <h3>Faculty Dashboard</h3>
      <h4>Applications Requiring Review</h4>
      {pendingApps.length === 0 ? <p>No applications to review.</p> : (
        <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr><th>App ID</th><th>Student ID</th><th>Exam ID</th><th>Reason</th><th>Action</th></tr>
          </thead>
          <tbody>
            {pendingApps.map(app => (
              <tr key={app.id}>
                <td>{app.id}</td>
                <td>{app.studentId}</td>
                <td>{app.examId}</td>
                <td>{app.reason}</td>
                <td>
                  <button onClick={() => handleApprove(app.id)} style={{ backgroundColor: 'lightgreen', marginRight: '5px', color: '#000' }}>Approve</button>
                  <button onClick={() => openRejectModal(app.id)} style={{ backgroundColor: 'lightcoral', color: '#000' }}>Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Rejection Dialog Box */}
      {rejectModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>Provide Rejection Reason</h4>
            <p>Please explain why this application does not meet the eligibility criteria.</p>
            <textarea 
              rows="4" 
              value={rejectReason} 
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter reason here..."
            />
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setRejectModalOpen(false)}>Cancel</button>
              <button className="btn-reject" onClick={confirmReject}>Confirm Rejection</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}