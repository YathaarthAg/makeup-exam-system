import React, { useState, useRef } from 'react';

export default function StudentDashboard({
  user,
  students,
  examinations,
  applications,
  setApplications,
  reviews,
  schedules,
  slots,
  statusRecords,
  setStatusRecords,
  auditLogs,
  setAuditLogs
}) {
  const [selectedExam, setSelectedExam] = useState('');
  const [reasonCategory, setReasonCategory] = useState('MEDICAL');
  const [reasonDetails, setReasonDetails] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [fieldError, setFieldError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const fileInputRef = useRef(null);

  const studentProfile = students.find((s) => s.user_id === user.user_id);
  const myApplications = applications.filter((app) => app.student_id === studentProfile?.student_id);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setAttachedFile(null);
      return;
    }
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      setFieldError('Invalid file format. Please upload a PDF, JPG, or PNG document.');
      setAttachedFile(null);
      e.target.value = '';
      return;
    }
    setFieldError('');
    setAttachedFile(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccessMsg('');

    if (!selectedExam) {
      setFieldError('Please select an examination.');
      return;
    }

    const trimmedReason = reasonDetails.trim();
    if (!trimmedReason) {
      setFieldError('Please enter the reason for missing the examination.');
      return;
    }
    if (/^[\d\s\W]+$/.test(trimmedReason)) {
      setFieldError('Reason cannot contain only numbers or special characters.');
      return;
    }
    const wordCount = trimmedReason.split(/\s+/).filter(Boolean).length;
    if (trimmedReason.length < 10 || wordCount < 3) {
      setFieldError('Please provide a valid explanation (at least 3 words and 10 characters).');
      return;
    }
    if (trimmedReason.length > 1000) {
      setFieldError('Reason details cannot exceed 1000 characters.');
      return;
    }

    if (!attachedFile) {
      setFieldError('Please attach a supporting document (e.g., medical certificate or official proof).');
      return;
    }

    const examIdNum = Number(selectedExam);
    const existingApp = myApplications.find((app) => app.examination_id === examIdNum);
    if (existingApp) {
      setFieldError('You are not permitted to submit an application for this examination.');
      return;
    }

    setFieldError('');
    const now = new Date().toISOString();
    const nextAppId = applications.length > 0 ? Math.max(...applications.map((a) => a.application_id)) + 1 : 2945;
    const sanitizedFileName = attachedFile.name.replace(/\s+/g, '_');

    const newApp = {
      application_id: nextAppId,
      student_id: studentProfile.student_id,
      examination_id: examIdNum,
      reason_category: reasonCategory,
      reason_details: trimmedReason,
      document_ref: `/uploads/${sanitizedFileName}`,
      status: 'SUBMITTED',
      created_at: now,
      submitted_at: now
    };

    const nextRecordId = statusRecords.length > 0 ? Math.max(...statusRecords.map((r) => r.status_record_id)) + 1 : 1;
    const newRecords = [
      { status_record_id: nextRecordId, application_id: nextAppId, from_status: null, to_status: 'DRAFT', changed_by: user.user_id, changed_at: now, remarks: 'Application initialized' },
      { status_record_id: nextRecordId + 1, application_id: nextAppId, from_status: 'DRAFT', to_status: 'SUBMITTED', changed_by: user.user_id, changed_at: now, remarks: 'Application submitted with supporting proof' }
    ];

    const nextLogId = auditLogs.length > 0 ? Math.max(...auditLogs.map((l) => l.log_id)) + 1 : 1;
    const newLog = {
      log_id: nextLogId,
      user_id: user.user_id,
      action: 'APPLICATION_SUBMITTED',
      entity_type: 'APPLICATION',
      entity_id: nextAppId,
      details: `Submitted make-up exam application for EXM${examIdNum} (${sanitizedFileName})`,
      occurred_at: now
    };

    setApplications([...applications, newApp]);
    setStatusRecords([...statusRecords, ...newRecords]);
    setAuditLogs([...auditLogs, newLog]);

    setSelectedExam('');
    setReasonDetails('');
    setAttachedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setSuccessMsg(`Application APP${nextAppId} submitted successfully.`);
  };

  const formatStatusLabel = (app, review) => {
    if (app.status === 'FINAL_STATUS' && review?.decision === 'REJECTED') return 'Rejected';
    if (app.status === 'SUBMITTED') return 'Submitted';
    if (app.status === 'UNDER_REVIEW') return 'Under Review';
    if (app.status === 'APPROVED') return 'Approved';
    if (app.status === 'SLOT_ASSIGNED' || app.status === 'SCHEDULED') return 'Slot Assigned';
    return app.status;
  };

  return (
    <div>
      <h3>Student Dashboard</h3>

      <div style={{ border: '1px solid #ccc', padding: '15px', marginBottom: '20px' }}>
        <h4>Submit Application</h4>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '480px' }}>
          <select value={selectedExam} onChange={(e) => setSelectedExam(e.target.value)}>
            <option value="">-- Select Examination --</option>
            {examinations.map((ex) => (
              <option key={ex.examination_id} value={ex.examination_id}>
                {ex.course_code} - {ex.course_name} ({ex.exam_type})
              </option>
            ))}
          </select>

          <select value={reasonCategory} onChange={(e) => setReasonCategory(e.target.value)}>
            <option value="MEDICAL">Category: Medical</option>
            <option value="FAMILY_EMERGENCY">Category: Family Emergency</option>
            <option value="INSTITUTE_DUTY">Category: Institute Duty</option>
            <option value="OTHER">Category: Other</option>
          </select>

          <div>
            <textarea
              placeholder="Reason for missing exam (min 3 words, max 1000 chars)"
              value={reasonDetails}
              onChange={(e) => setReasonDetails(e.target.value)}
              rows="3"
              maxLength={1000}
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
            <div style={{ fontSize: '12px', color: '#666', textAlign: 'right' }}>
              {reasonDetails.length} / 1000 characters
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold' }}>
              Supporting Document (PDF, JPG, PNG — Required):
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              style={{ padding: '6px', border: '1px solid #ccc', borderRadius: '4px', background: '#fafafa' }}
            />
          </div>

          {fieldError && <p style={{ color: '#dc3545', margin: 0, fontSize: '14px', fontWeight: 'bold' }}>{fieldError}</p>}
          {successMsg && <p style={{ color: 'green', margin: 0, fontSize: '14px', fontWeight: 'bold' }}>{successMsg}</p>}

          <button type="submit">Submit Application</button>
        </form>
      </div>

      <h4>My Applications</h4>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>App ID</th>
            <th>Examination</th>
            <th>Document</th>
            <th>Status</th>
            <th>Faculty Remarks</th>
            <th>Schedule</th>
          </tr>
        </thead>
        <tbody>
          {myApplications.map((app) => {
            const exam = examinations.find((ex) => ex.examination_id === app.examination_id);
            const review = reviews.find((r) => r.application_id === app.application_id);
            const activeSchedule = schedules.find(
              (sc) => sc.application_id === app.application_id && sc.schedule_status !== 'CANCELLED'
            );
            const assignedSlot = activeSchedule
              ? slots.find((sl) => sl.slot_id === activeSchedule.slot_id)
              : null;

            const isRejected = review?.decision === 'REJECTED' || app.status === 'REJECTED';
            const displayStatus = formatStatusLabel(app, review);

            return (
              <tr key={app.application_id}>
                <td>APP{app.application_id}</td>
                <td>
                  <strong>EXM{app.examination_id}</strong>
                  {exam ? ` — ${exam.course_code} (${exam.course_name})` : ''}
                </td>
                <td style={{ fontSize: '13px' }}>
                  {app.document_ref ? app.document_ref.split('/').pop() : 'None'}
                </td>
                <td>
                  <strong
                    style={{
                      color: isRejected ? 'red' : app.status === 'APPROVED' || assignedSlot ? 'green' : 'black'
                    }}
                  >
                    {displayStatus}
                  </strong>
                </td>
                <td>{review ? review.comment : 'Pending review'}</td>
                <td>
                  {isRejected
                    ? 'N/A'
                    : assignedSlot
                    ? `${assignedSlot.slot_date} @ ${assignedSlot.start_time.slice(0, 5)} (${assignedSlot.room})`
                    : 'Pending'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}