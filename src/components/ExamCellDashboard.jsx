import React, { useState } from 'react';

export default function ExamCellDashboard({ applications, setApplications, slots }) {
  const approvedApps = applications.filter(app => app.status === 'Approved');
  const [selectedSlots, setSelectedSlots] = useState({});

  const handleSlotSelection = (appId, slotId) => {
    setSelectedSlots({ ...selectedSlots, [appId]: slotId });
  };

  const handleAssign = (appId) => {
    const slotId = selectedSlots[appId];
    if (!slotId) return alert("Please select a slot");
    
    const fullSlotDetails = slots.find(s => s.id === slotId);
    
    setApplications(applications.map(app => 
      app.id === appId ? { ...app, status: 'Slot Assigned', slot: fullSlotDetails } : app
    ));
  };

  return (
    <div>
      <h3>Examination Cell Dashboard</h3>
      <h4>Assign Examination Slots</h4>
      {approvedApps.length === 0 ? <p>No approved applications pending scheduling.</p> : (
        <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr><th>App ID</th><th>Student ID</th><th>Exam ID</th><th>Assign Slot</th><th>Action</th></tr>
          </thead>
          <tbody>
            {approvedApps.map(app => (
              <tr key={app.id}>
                <td>{app.id}</td>
                <td>{app.studentId}</td>
                <td>{app.examId}</td>
                <td>
                  <select onChange={(e) => handleSlotSelection(app.id, e.target.value)}>
                    <option value="">-- Select Slot --</option>
                    {slots.map(s => <option key={s.id} value={s.id}>{s.date} | {s.time} | {s.room}</option>)}
                  </select>
                </td>
                <td>
                  <button onClick={() => handleAssign(app.id)}>Confirm Schedule</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}