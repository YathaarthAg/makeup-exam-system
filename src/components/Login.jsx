import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Mock user database with passwords
  const users = [
    { id: '24UCC150', password: 'password123', name: 'Aarav (Student)', role: 'Student' },
    { id: 'FAC042', password: 'password123', name: 'Prof. Mehta (Faculty)', role: 'Faculty' },
    { id: 'EC01', password: 'password123', name: 'Exam Cell Admin', role: 'Examination Cell' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // FR-001: Authenticate user
    const foundUser = users.find(u => u.id === userId && u.password === password);
    
    if (foundUser) {
      setError('');
      onLogin(foundUser);
    } else {
      // FR-002: Authentication Failure
      setError('Invalid User ID or Password.');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', textAlign: 'center', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', background: 'white' }}>
      <h3>System Login</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
        <input 
          type="text" 
          placeholder="User ID (e.g., 24UCC150)" 
          value={userId} 
          onChange={(e) => setUserId(e.target.value)}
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