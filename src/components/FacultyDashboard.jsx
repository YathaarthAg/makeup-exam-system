import React, { useState } from 'react';

export default function FacultyDashboard({
  user,
  facultyList,
  students,
  eligibilityCriteria,
  applications,
  setApplications,
  reviews,
  setReviews,
  criteriaResults,
  setCriteriaResults,
  statusRecords,
  setStatusRecords,
  auditLogs,
  setAuditLogs
}) {
  const pendingApps = applications.filter((app) => app.status === 'SUBMITTED' || app.status === 'UNDER_REVIEW');
  const facultyProfile = facultyList.find((f) => f.user_id === user.user_id);

  // Unchecked by default so faculty actively verifies each criterion
  const [checkedCriteria, setCheckedCriteria] = useState({});
  const [actionError, setActionError] = useState('');

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [activeAppId, setActiveAppId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [modalError, setModalError] = useState('');

  const isCriterionChecked = (appId, criteriaId) => {
    return Boolean(checkedCriteria[appId]?.[criteriaId]);
  };

  const toggleCriterion = (appId, criteriaId) => {
    setActionError('');
    const currentVal = isCriterionChecked(appId, criteriaId);
    setCheckedCriteria({
      ...checkedCriteria,
      [appId]: {
        ...(checkedCriteria[appId] || {}),
        [criteriaId]: !currentVal
      }
    });
  };

  const handleApprove = (appId) => {
    const activeCriteria = eligibilityCriteria.filter((c) => c.is_active);
    const allSatisfied = activeCriteria.every((c) => isCriterionChecked(appId, c.criteria_id));

    if (!allSatisfied) {
      setActionError(`Cannot approve APP${appId}: please verify all eligibility criteria first.`);
      return;
    }

    setActionError('');
    const now = new Date().toISOString();
    const nextReviewId = reviews.length > 0 ? Math.max(...reviews.map((r) => r.review_id)) + 1 : 781;

    const newReview = {
      review_id: nextReviewId,
      application_id: appId,
      faculty_id: facultyProfile.faculty_id,
      eligibility_result: 'ELIGIBLE',
      decision: 'APPROVED',
      comment: 'Meets eligibility criteria',
      reviewed_at: now
    };

    const newCriterionRows = activeCriteria.map((c) => ({
      review_id: nextReviewId,
      criteria_id: c.criteria_id,
      satisfied: true
    }));

    const nextRecordId = statusRecords.length > 0 ? Math.max(...statusRecords.map((r) => r.status_record_id)) + 1 : 1;
    const newRecords = [
      { status_record_id: nextRecordId, application_id: appId, from_status: 'SUBMITTED', to_status: 'UNDER_REVIEW', changed_by: user.user_id, changed_at: now, remarks: 'Opened for faculty review' },
      { status_record_id: nextRecordId + 1, application_id: appId, from_status: 'UNDER_REVIEW', to_status: 'APPROVED', changed_by: user.user_id, changed_at: now, remarks: 'Meets eligibility criteria' }
    ];

    const nextLogId = auditLogs.length > 0 ? Math.max(...auditLogs.map((l) => l.log_id)) + 1 : 1;
    const newLog = {
      log_id: nextLogId,
      user_id: user.user_id,
      action: 'APPLICATION_APPROVED',
      entity_type: 'APPLICATION',
      entity_id: appId,
      details: `Approved application APP${appId}`,
      occurred_at: now
    };

    setApplications(applications.map((app) => (app.application_id === appId ? { ...app, status: 'APPROVED' } : app)));
    setReviews([...reviews, newReview]);
    setCriteriaResults([...criteriaResults, ...newCriterionRows]);
    setStatusRecords([...statusRecords, ...newRecords]);
    setAuditLogs([...auditLogs, newLog]);
  };

  const openRejectModal = (appId) => {
    setActionError('');
    setActiveAppId(appId);
    setRejectReason('');
    setModalError('');
    setRejectModalOpen(true);
  };

  const confirmReject = () => {
    if (!rejectReason.trim()) {
      setModalError('Please enter a rejection reason before continuing.');
      return;
    }

    const activeCriteria = eligibilityCriteria.filter((c) => c.is_active);
    const now = new Date().toISOString();
    const nextReviewId = reviews.length > 0 ? Math.max(...reviews.map((r) => r.review_id)) + 1 : 781;

    const newReview = {
      review_id: nextReviewId,
      application_id: activeAppId,
      faculty_id: facultyProfile.faculty_id,
      eligibility_result: 'NOT_ELIGIBLE',
      decision: 'REJECTED',
      comment: rejectReason.trim(),
      reviewed_at: now
    };

    const newCriterionRows = activeCriteria.map((c) => ({
      review_id: nextReviewId,
      criteria_id: c.criteria_id,
      satisfied: isCriterionChecked(activeAppId, c.criteria_id)
    }));

    const nextRecordId = statusRecords.length > 0 ? Math.max(...statusRecords.map((r) => r.status_record_id)) + 1 : 1;
    const newRecords = [
      { status_record_id: nextRecordId, application_id: activeAppId, from_status: 'SUBMITTED', to_status: 'UNDER_REVIEW', changed_by: user.user_id, changed_at: now, remarks: 'Opened for faculty review' },
      { status_record_id: nextRecordId + 1, application_id: activeAppId, from_status: 'UNDER_REVIEW', to_status: 'REJECTED', changed_by: user.user_id, changed_at: now, remarks: rejectReason.trim() },
      { status_record_id: nextRecordId + 2, application_id: activeAppId, from_status: 'REJECTED', to_status: 'FINAL_STATUS', changed_by: user.user_id, changed_at: now, remarks: 'Rejected application closed' }
    ];

    const nextLogId = auditLogs.length > 0 ? Math.max(...auditLogs.map((l) => l.log_id)) + 1 : 1;
    const newLog = {
      log_id: nextLogId,
      user_id: user.user_id,
      action: 'APPLICATION_REJECTED',
      entity_type: 'APPLICATION',
      entity_id: activeAppId,
      details: `Rejected application APP${activeAppId}: ${rejectReason.trim()}`,
      occurred_at: now
    };

    setApplications(
      applications.map((app) => (app.application_id === activeAppId ? { ...app, status: 'FINAL_STATUS' } : app))
    );
    setReviews([...reviews, newReview]);
    setCriteriaResults([...criteriaResults, ...newCriterionRows]);
    setStatusRecords([...statusRecords, ...newRecords]);
    setAuditLogs([...auditLogs, newLog]);
    setRejectModalOpen(false);
  };

  return (
    <div>
      <h3>Faculty Dashboard</h3>
      <h4>Applications Requiring Review</h4>

      {actionError && <p style={{ color: '#dc3545', fontWeight: 'bold' }}>{actionError}</p>}

      {pendingApps.length === 0 ? (
        <p>No applications to review.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>App ID</th>
              <th>Student ID</th>
              <th>Exam ID</th>
              <th>Reason</th>
              <th>Supporting Proof</th>
              <th>Eligibility Verification</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {pendingApps.map((app) => {
              const student = students.find((s) => s.student_id === app.student_id);
              return (
                <tr key={app.application_id}>
                  <td>APP{app.application_id}</td>
                  <td>{student ? student.roll_no : app.student_id}</td>
                  <td>EXM{app.examination_id}</td>
                  <td>
                    <strong>[{app.reason_category}]</strong> {app.reason_details}
                  </td>
                  <td style={{ fontSize: '13px' }}>
                    {app.document_ref ? (
                      <span style={{ background: '#e9ecef', padding: '4px 8px', borderRadius: '4px' }}>
                        {app.document_ref.split('/').pop()}
                      </span>
                    ) : (
                      <span style={{ color: 'red' }}>Missing</span>
                    )}
                  </td>
                  <td>
                    {eligibilityCriteria
                      .filter((c) => c.is_active)
                      .map((c) => (
                        <label key={c.criteria_id} style={{ display: 'block', fontSize: '13px', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={isCriterionChecked(app.application_id, c.criteria_id)}
                            onChange={() => toggleCriterion(app.application_id, c.criteria_id)}
                            style={{ marginRight: '6px' }}
                          />
                          {c.code}
                        </label>
                      ))}
                  </td>
                  <td>
                    <button
                      onClick={() => handleApprove(app.application_id)}
                      style={{ backgroundColor: 'lightgreen', marginRight: '5px', color: '#000' }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => openRejectModal(app.application_id)}
                      style={{ backgroundColor: 'lightcoral', color: '#000' }}
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              );
            })}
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
            {modalError && <p style={{ color: '#dc3545', margin: 0, fontSize: '14px', fontWeight: 'bold' }}>{modalError}</p>}
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setRejectModalOpen(false)}>
                Cancel
              </button>
              <button className="btn-reject" onClick={confirmReject}>
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}