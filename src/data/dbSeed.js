export const initialDB = {
  users: [
    { user_id: 1, name: 'Aarav', email: '24ucc150@lnmiit.ac.in', password: 'password123', role: 'STUDENT', account_status: 'ACTIVE' },
    { user_id: 2, name: 'Prof. Mehta', email: 'fac042@lnmiit.ac.in', password: 'password123', role: 'FACULTY', account_status: 'ACTIVE' },
    { user_id: 3, name: 'Exam Cell Admin', email: 'ec01@lnmiit.ac.in', password: 'password123', role: 'EXAM_CELL', account_status: 'ACTIVE' }
  ],
  students: [
    { student_id: 1, user_id: 1, roll_no: '24UCC150', program: 'CSE', semester: 5, contact_no: '9876543210' }
  ],
  faculty: [
    { faculty_id: 1, user_id: 2, faculty_code: 'FAC042', department: 'CSE' }
  ],
  exam_cell_users: [
    { cell_id: 1, user_id: 3, cell_code: 'EC01', office_name: 'Examination Cell' }
  ],
  examinations: [
    { examination_id: 501, course_code: 'CSE201', course_name: 'Data Structures', exam_type: 'MID_TERM', exam_date: '2026-09-10' },
    { examination_id: 502, course_code: 'CS314', course_name: 'Software Engineering', exam_type: 'MID_TERM', exam_date: '2026-09-12' }
  ],
  eligibility_criteria: [
    { criteria_id: 1, code: 'VALID_PROOF', description: 'Valid supporting document/certificate verified for the stated reason', is_active: true },
    { criteria_id: 2, code: 'ATTENDANCE_MIN', description: 'Student meets minimum course attendance requirement', is_active: true }
  ],
  makeup_applications: [
    {
      application_id: 2944,
      student_id: 1,
      examination_id: 501,
      reason_category: 'MEDICAL',
      reason_details: 'Hospitalized due to viral fever during mid-term week',
      document_ref: '/uploads/med_cert_24UCC150.pdf',
      status: 'SUBMITTED',
      created_at: '2026-09-14T10:25:00.000Z',
      submitted_at: '2026-09-14T10:30:00.000Z'
    }
  ],
  faculty_reviews: [],
  review_criteria_results: [],
  examination_slots: [
    {
      slot_id: 12,
      examination_id: 501,
      slot_date: '2026-09-21',
      start_time: '10:00:00',
      end_time: '12:00:00',
      room: 'LH-2',
      capacity: 30,
      booked_count: 0,
      is_active: true
    },
    {
      slot_id: 13,
      examination_id: 502,
      slot_date: '2026-09-22',
      start_time: '14:00:00',
      end_time: '16:00:00',
      room: 'LH-1',
      capacity: 30,
      booked_count: 0,
      is_active: true
    }
  ],
  examination_schedules: [],
  status_records: [
    { status_record_id: 1, application_id: 2944, from_status: null, to_status: 'DRAFT', changed_by: 1, changed_at: '2026-09-14T10:25:00.000Z', remarks: 'Application initialized' },
    { status_record_id: 2, application_id: 2944, from_status: 'DRAFT', to_status: 'SUBMITTED', changed_by: 1, changed_at: '2026-09-14T10:30:00.000Z', remarks: 'Application submitted' }
  ],
  user_sessions: [],
  audit_logs: [
    { log_id: 1, user_id: 1, action: 'APPLICATION_SUBMITTED', entity_type: 'APPLICATION', entity_id: 2944, details: 'Submitted make-up exam application for CSE201', occurred_at: '2026-09-14T10:30:00.000Z' }
  ]
};