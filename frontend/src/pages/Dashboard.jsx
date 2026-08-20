import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PlusCircle, Activity, Award } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        };
        const { data } = await axios.get('http://localhost:5000/api/interviews', config);
        setInterviews(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchInterviews();
  }, [user]);

  const chartData = interviews.slice().reverse().map((inv, index) => ({
    name: `Int ${index + 1}`,
    score: inv.scores?.overallScore || 0,
  }));

  const latestScore = interviews.length > 0 ? interviews[0].scores.overallScore : 0;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Welcome back, {user.name}</h2>
          <p style={{ color: '#94a3b8' }}>Track your interview progress</p>
        </div>
        <Link to="/setup" className="btn btn-primary">
          <PlusCircle size={20} /> New Interview
        </Link>
      </div>

      <div className="cards-grid" style={{ marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '1rem', borderRadius: '12px' }}>
            <Activity size={32} className="text-primary" />
          </div>
          <div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Total Interviews</p>
            <h2 style={{ margin: 0 }}>{interviews.length}</h2>
          </div>
        </div>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '1rem', borderRadius: '12px' }}>
            <Award size={32} style={{ color: 'var(--accent)' }} />
          </div>
          <div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Latest Score</p>
            <h2 style={{ margin: 0 }}>{latestScore}%</h2>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>Performance Trend</h3>
        {interviews.length > 0 ? (
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ background: 'var(--secondary)', border: '1px solid var(--glass-border)' }}
                />
                <Line type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={3} dot={{ fill: 'var(--primary)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem 0' }}>No interview data available yet. Start your first interview!</p>
        )}
      </div>

      <div className="glass-panel">
        <h3 style={{ marginBottom: '1.5rem' }}>Recent Interviews</h3>
        {loading ? (
          <p>Loading...</p>
        ) : interviews.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>No recent interviews.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {interviews.map((inv) => (
              <div key={inv._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <div>
                  <h4 style={{ margin: '0 0 0.25rem 0' }}>{inv.role}</h4>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>Difficulty: {inv.difficulty} • {new Date(inv.createdAt).toLocaleDateString()}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--accent)' }}>{inv.scores.overallScore}%</span>
                  </div>
                  <Link to={`/results/${inv._id}`} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
