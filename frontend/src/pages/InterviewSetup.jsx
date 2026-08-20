import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const InterviewSetup = () => {
  const [role, setRole] = useState('Software Engineer');
  const [difficulty, setDifficulty] = useState('Medium');
  const [rounds, setRounds] = useState({
    hr: true,
    technical: true,
    behavioral: false,
    systemDesign: false,
    coding: false,
  });
  
  const navigate = useNavigate();

  const handleRoundChange = (e) => {
    setRounds({ ...rounds, [e.target.name]: e.target.checked });
  };

  const handleStart = () => {
    const selectedRounds = [];
    if(rounds.hr) selectedRounds.push('HR');
    if(rounds.technical) selectedRounds.push('Technical');
    if(rounds.behavioral) selectedRounds.push('Behavioral');
    if(rounds.systemDesign) selectedRounds.push('System Design');
    if(rounds.coding) selectedRounds.push('Coding');
    
    navigate('/interview', { state: { role, difficulty, rounds: selectedRounds } });
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '600px' }}>
        <h2 style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
          Interview Setup
        </h2>

        <div className="form-group">
          <label className="form-label">Select Role</label>
          <select 
            className="form-input" 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Software Engineer">Software Engineer</option>
            <option value="Data Analyst">Data Analyst</option>
            <option value="Product Manager">Product Manager</option>
            <option value="Frontend Developer">Frontend Developer</option>
            <option value="Backend Developer">Backend Developer</option>
            <option value="Full Stack Developer">Full Stack Developer</option>
            <option value="DevOps Engineer">DevOps Engineer</option>
            <option value="UI/UX Designer">UI/UX Designer</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Difficulty Level</label>
          <select 
            className="form-input" 
            value={difficulty} 
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" style={{ marginBottom: '1rem' }}>Include Rounds</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" name="hr" checked={rounds.hr} onChange={handleRoundChange} />
              HR Round
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" name="technical" checked={rounds.technical} onChange={handleRoundChange} />
              Technical Round
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" name="behavioral" checked={rounds.behavioral} onChange={handleRoundChange} />
              Behavioral Round
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" name="systemDesign" checked={rounds.systemDesign} onChange={handleRoundChange} />
              System Design
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" name="coding" checked={rounds.coding} onChange={handleRoundChange} />
              Coding Round
            </label>
          </div>
        </div>

        <div style={{ marginTop: '2.5rem', background: 'rgba(59, 130, 246, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.5rem 0', color: '#60a5fa' }}>Permissions Checklist</h4>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', margin: 0 }}>
            Ensure you are in a quiet room and your browser is allowed to access your Camera and Microphone.
          </p>
        </div>

        <button 
          onClick={handleStart} 
          className="btn btn-primary" 
          style={{ width: '100%', marginTop: '2rem', padding: '1rem', fontSize: '1.1rem' }}
          disabled={!rounds.hr && !rounds.technical && !rounds.behavioral && !rounds.systemDesign && !rounds.coding}
        >
          Start Interview Session
        </button>
      </div>
    </div>
  );
};

export default InterviewSetup;
