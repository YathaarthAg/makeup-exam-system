import React, { useState } from 'react';

export default function ExamCellDashboard({
  user,
  examCellUsers,
  students,
  applications,
  setApplications,
  slots,
  setSlots,
  schedules,
  setSchedules,
  statusRecords,
  setStatusRecords,
  auditLogs,
  setAuditLogs
}) {
  const approvedApps = applications.filter(
    (app) => app.status === 'APPROVED' || app.status === 'PENDING_SCHEDULING'
  );
  const cellProfile = examCellUsers.find((c) => c.user_id === user.user_id);

  const [selectedSlots, setSelectedSlots] = useState({});
  const [slotError, setSlotError] = useState('');

  const handleSlotSelection = (appId, slotId) => {
    setSlotError('');
    setSelectedSlots({ ...selectedSlots, [appId]: slotId });
  };

  const handleAssign = (appId) => {
    const chosenSlotId = Number(selectedSlots[appId]);
    if (!chosenSlotId) {
      setSlotError('Please select an available examination slot.');
      return;
    }

    const app = applications.find((a) => a.application_id === appId);
    const slot = slots.find((s) => s.slot_id === chosenSlotId);

    // FR-028 & BR-008: Validate same examination, active status, and remaining capacity
    if (!slot || slot.examination_id !== app.examination_id || !slot.is_active || slot.booked_count >= slot.capacity) {
      setSlotError('This slot is no longer available. Please select another slot.');
      return;
    }

    setSlotError('');
    const now = new Date().toISOString();
    const nextScheduleId = schedules.length > 0 ? Math.max(...schedules.map((sc) => sc.schedule_id)) + 1 : 998;

    const newSchedule = {
      schedule_id: nextScheduleId,
      application_id: appId,
      slot_id: slot.slot_id,
      assigned_by: cellProfile.cell_id,
      assigned_at: now,
      schedule_status: 'SCHEDULED'
    };

    const nextRecordId = statusRecords.length > 0 ? Math.max(...statusRecords.map((r) => r.status_record_id)) + 1 : 1;
    const newRecords = [
      { status_record_id: nextRecordId, application_id: appId, from_status: app.status, to_status: 'SLOT_ASSIGNED', changed_by: user.user_id, changed_at: now, remarks: `slot ${slot.slot_id}` },
      { status_record_id: nextRecordId + 1, application_id: appId, from_status: 'SLOT_ASSIGNED', to_status: 'SCHEDULED', changed_by: user.user_id, changed_at: now, remarks: 'Schedule confirmed' }
    ];

    const nextLogId = auditLogs.length > 0 ? Math.max(...auditLogs.map((l) => l.log_id)) + 1 : 1;
    const newLog = {
      log_id: nextLogId,
      user_id: user.user_id,
      action: 'SLOT_ASSIGNED',
      entity_type: 'APPLICATION',
      entity_id: appId,
      details: `Assigned slot S${slot.slot_id} (${slot.room}) to APP${appId}`,
      occurred_at: now
    };

    setSchedules([...schedules, newSchedule]);
    setSlots(
      slots.map((s) =>
        s.slot_id === slot.slot_id ? { ...s, booked_count: s.booked_count + 1 } : s
      )
    );
    setApplications(
      applications.map((a) =>
        a.application_id === appId ? { ...a, status: 'SLOT_ASSIGNED' } : a
      )
    );
    setStatusRecords([...statusRecords, ...newRecords]);
    setAuditLogs([...auditLogs, newLog]);
  };

  return (
    <div>
      <h3>Examination Cell Dashboard</h3>
      <h4>Assign Examination Slots</h4>

      {slotError && <p style={{ color: '#dc3545', fontWeight: 'bold' }}>{slotError}</p>}

      {approvedApps.length === 0 ? (
        <p>No approved applications pending scheduling.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>App ID</th>
              <th>Student ID</th>
              <th>Exam ID</th>
              <th>Assign Slot</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {approvedApps.map((app) => {
              const student = students.find((s) => s.student_id === app.student_id);
              const matchingSlots = slots.filter(
                (s) => s.examination_id === app.examination_id && s.is_active && s.booked_count < s.capacity
              );

              return (
                <tr key={app.application_id}>
                  <td>APP{app.application_id}</td>
                  <td>{student ? student.roll_no : app.student_id}</td>
                  <td>EXM{app.examination_id}</td>
                  <td>
                    <select
                      value={selectedSlots[app.application_id] || ''}
                      onChange={(e) => handleSlotSelection(app.application_id, e.target.value)}
                    >
                      <option value="">-- Select Slot --</option>
                      {matchingSlots.map((s) => (
                        <option key={s.slot_id} value={s.slot_id}>
                          {s.slot_date} | {s.start_time.slice(0, 5)} | {s.room} ({s.capacity - s.booked_count} of {s.capacity} seats available)
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button onClick={() => handleAssign(app.application_id)}>Confirm Schedule</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}