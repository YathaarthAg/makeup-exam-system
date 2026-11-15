import React, { useState } from 'react';

export default function Login({ users, students, facultyList, examCellUsers, onLogin }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanId = identifier.trim().toLowerCase();

    const foundUser = users.find((u) => {
      if (u.account_status !== 'ACTIVE') return false;
      if (u.email.toLowerCase() === cleanId) return true;

      const student = students.find((s) => s.user_id === u.user_id);
      if (student && student.roll_no.toLowerCase() === cleanId) return true;

      const fac = facultyList.find((f) => f.user_id === u.user_id);
      if (fac && fac.faculty_code.toLowerCase() === cleanId) return true;

      const cell = examCellUsers.find((c) => c.user_id === u.user_id);
      if (cell && cell.cell_code.toLowerCase() === cleanId) return true;

      return false;
    });

    if (foundUser && foundUser.password === password) {
      setError('');
      onLogin(foundUser);
    } else {
      setError('Invalid User ID or Password.');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', textAlign: 'center', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', background: 'white' }}>
      <h3>System Login</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
        <input
          type="text"
          placeholder="User ID or Email (e.g., 24UCC150)"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          required
          style={{ padding: '10px' }}
        />
        <input
          type="password"
          placeholder="Password (use: password123)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: '10px' }}
        />
        {error && <p style={{ color: 'red', margin: '0', fontSize: '14px' }}>{error}</p>}
        <button type="submit">Login</button>
      </form>
    </div>
  );
}