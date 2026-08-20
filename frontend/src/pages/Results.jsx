import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';

const Results = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get(`http://localhost:5000/api/interviews/${id}`, config);
        setResult(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id, user]);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading Analysis...</div>;
  if (!result) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Result not found.</div>;

  const data = [
    { subject: 'Confidence', A: result.scores.confidenceScore || 0, fullMark: 100 },
    { subject: 'Technical', A: result.scores.technicalScore || 0, fullMark: 100 },
    { subject: 'Communication', A: result.scores.communicationScore || 0, fullMark: 100 },
    { subject: 'Vocabulary', A: result.scores.vocabularyScore || 0, fullMark: 100 },
    { subject: 'Relevance', A: result.scores.relevanceScore || 0, fullMark: 100 },
  ];

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--accent)'; // Green
    if (score >= 60) return '#fbbf24'; // Yellow
    return 'var(--danger)'; // Red
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '4rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Link to="/dashboard" className="btn btn-secondary" style={{ padding: '0.5rem' }}>
          <ArrowLeft size={20} />
        </Link>
        <h2 style={{ margin: 0 }}>Interview Analysis Report</h2>
      </div>

      <div className="cards-grid" style={{ marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h3 style={{ color: '#94a3b8' }}>Overall Score</h3>
          <h1 style={{ fontSize: '4rem', color: getScoreColor(result.scores.overallScore) }}>
            {result.scores.overallScore}%
          </h1>
          <p style={{ marginTop: '1rem' }}>Role: <strong>{result.role}</strong></p>
          <p style={{ color: '#94a3b8' }}>Difficulty: {result.difficulty}</p>
        </div>
        
        <div className="glass-panel" style={{ height: '300px', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '0.5rem' }}>Skill Map</h4>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
              <PolarGrid stroke="rgba(255,255,255,0.2)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#f8fafc', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Score" dataKey="A" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.5} />
              <Tooltip contentStyle={{ background: 'var(--secondary)', border: '1px solid var(--glass-border)' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem', height: '350px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '1rem', color: '#94a3b8' }}>Detailed Metric Breakdown</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
            <XAxis dataKey="subject" stroke="#cbd5e1" tick={{ fill: '#cbd5e1', fontSize: 12 }} />
            <YAxis domain={[0, 100]} stroke="#cbd5e1" tick={{ fill: '#cbd5e1', fontSize: 12 }} />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ background: 'var(--secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }} 
            />
            <Bar dataKey="A" name="Score" fill="var(--accent)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={24} className="text-primary" /> AI Feedback
        </h3>
        <p style={{ fontSize: '1.1rem', lineHeight: '1.6', marginTop: '1rem' }}>
          {result.feedback}
        </p>
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Transcript Analysis</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {result.transcript.map((item, index) => (
          <div key={index} className="glass-panel">
            <h4 style={{ color: '#60a5fa', marginBottom: '0.5rem' }}>Q: {item.question}</h4>
            <p style={{ color: '#e2e8f0', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px' }}>
              <strong>Your Answer:</strong> {item.answer || <em>No answer provided</em>}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Results;
