import React from 'react';
import { Link } from 'react-router-dom';
import { Mic, Video, Brain, Award } from 'lucide-react';

const Home = () => {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem' }} className="animate-fade-in">
      <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', lineHeight: 1.2 }}>
        Master Your Next Interview <br /> with AI
      </h1>
      <p style={{ fontSize: '1.2rem', color: '#94a3b8', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
        Practice with our advanced AI interviewer. Get real-time feedback on your confidence, communication, and technical skills.
      </p>
      
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '4rem' }}>
        <Link to="/signup" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
          Start Practicing Now
        </Link>
        <Link to="/login" className="btn btn-secondary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
          Sign In
        </Link>
      </div>

      <div className="cards-grid" style={{ textAlign: 'left' }}>
        <div className="glass-panel">
          <Brain className="text-primary" size={40} style={{ marginBottom: '1rem', color: 'var(--primary)' }} />
          <h3>Dynamic AI Questions</h3>
          <p style={{ color: '#94a3b8' }}>Our AI adapts to your selected role and difficulty, asking relevant technical and behavioral questions.</p>
        </div>
        <div className="glass-panel">
          <Video className="text-primary" size={40} style={{ marginBottom: '1rem', color: 'var(--accent)' }} />
          <h3>Realistic Experience</h3>
          <p style={{ color: '#94a3b8' }}>Using your webcam and microphone to simulate a real face-to-face interview environment.</p>
        </div>
        <div className="glass-panel">
          <Award className="text-primary" size={40} style={{ marginBottom: '1rem', color: '#fbbf24' }} />
          <h3>Detailed Analysis</h3>
          <p style={{ color: '#94a3b8' }}>Receive instant scoring on confidence, communication, and technical depth.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
