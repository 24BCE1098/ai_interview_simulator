import React, { useState, useEffect, useRef, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { Mic, MicOff, CheckCircle } from 'lucide-react';

const questionsBank = {
  'Software Engineer': [
    "Tell me about a time you solved a complex technical problem.",
    "Can you explain the difference between REST and GraphQL?",
    "How do you ensure your code is scalable and maintainable?",
    "Describe a challenging bug you recently fixed."
  ],
  'Data Analyst': [
    "What is your process for cleaning a messy dataset?",
    "Explain p-value to a non-technical stakeholder.",
    "How do you handle missing values in a dataset?",
    "Describe a time your insights influenced a business decision."
  ],
  'Product Manager': [
    "How do you prioritize features for a product roadmap?",
    "Describe a time you had to say no to a stakeholder request.",
    "What metrics do you track to measure product success?",
    "How do you handle conflicting feedback from users?"
  ],
  'Frontend Developer': [
    "Can you explain the virtual DOM in React?",
    "How do you optimize a web application for performance and speed?",
    "What are your strategies for ensuring web accessibility?",
    "Explain the concept of responsive design."
  ],
  'Backend Developer': [
    "How do you design a scalable RESTful API?",
    "Explain the concepts of database normalization and denormalization.",
    "How do you implement authentication and authorization in a backend service?",
    "Describe a complex database migration you have performed."
  ],
  'Full Stack Developer': [
    "How do you manage state across a full stack application?",
    "Describe your process for debugging an issue that spans frontend and backend.",
    "What is your approach to CI/CD pipelines?",
    "Explain how you handle CORS issues."
  ],
  'DevOps Engineer': [
    "What is Infrastructure as Code (IaC)?",
    "Explain the difference between Docker and Kubernetes.",
    "How do you implement zero-downtime deployments?",
    "Describe a time you resolved a critical production incident."
  ],
  'UI/UX Designer': [
    "Walk me through your design process from concept to prototype.",
    "How do you incorporate user feedback into your designs?",
    "Explain your approach to designing for accessibility.",
    "Describe a time you had to compromise a design due to technical constraints."
  ]
};

const InterviewScreen = () => {
  const { state } = useLocation();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const videoRef = useRef(null);
  
  const [stream, setStream] = useState(null);
  const streamRef = useRef(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [transcriptData, setTranscriptData] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [status, setStatus] = useState('initializing'); 
  const [submitting, setSubmitting] = useState(false);

  const recognitionRef = useRef(null);

  useEffect(() => {
    const roleQ = questionsBank[state?.role] || questionsBank['Software Engineer'];
    setQuestions(roleQ.slice(0, 3)); 

    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((s) => {
        setStream(s);
        streamRef.current = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
        setStatus('ready');
      })
      .catch((err) => {
        console.error("Error accessing media devices", err);
        alert("Please allow camera and mic permissions.");
      });

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        setCurrentAnswer((prev) => prev + " " + finalTranscript);
      };
      
      recognitionRef.current = recognition;
    } else {
      alert("Your browser does not support Speech Recognition. Please use Google Chrome.");
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      window.speechSynthesis.cancel();
    };
  }, [state]);

  const speakQuestion = (text) => {
    setStatus('asking');
    window.speechSynthesis.cancel();
    
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => {
        setStatus('ready_to_listen');
      };
      window.speechSynthesis.speak(utterance);
    }, 500);
  };

  const playBeep = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.error(e);
    }
  };

  const startNextQuestion = () => {
    if (currentIndex < questions.length) {
      playBeep();
      setTimeout(() => {
        speakQuestion(questions[currentIndex]);
      }, 300);
    } else {
      setStatus('finished');
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setStatus('ready');
      
      const newEntry = {
        question: questions[currentIndex],
        answer: currentAnswer.trim()
      };
      setTranscriptData(prev => [...prev, newEntry]);
      setCurrentAnswer('');
      
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentAnswer('');
      recognitionRef.current.start();
      setIsRecording(true);
      setStatus('listening');
    }
  };

  useEffect(() => {
    if (status === 'ready' && currentIndex === 0 && transcriptData.length === 0) {
       startNextQuestion();
    }
  }, [status]);

  useEffect(() => {
    if (status === 'ready' && currentIndex > 0 && currentIndex < questions.length) {
       setTimeout(() => {
         startNextQuestion();
       }, 2000);
    } else if (currentIndex >= questions.length && transcriptData.length > 0) {
       setStatus('finished');
    }
  }, [currentIndex]);

  const submitInterview = async () => {
    setSubmitting(true);
    try {
      const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` } };
      const payload = {
        role: state.role,
        difficulty: state.difficulty,
        rounds: state.rounds,
        transcript: transcriptData
      };
      const { data } = await axios.post('http://localhost:5000/api/interviews', payload, config);
      
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
      
      navigate(`/results/${data._id}`);
    } catch (error) {
      console.error(error);
      alert("Failed to submit interview.");
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '80vh' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>AI Interview Session</h2>
        <div style={{ background: 'var(--glass-bg)', padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
          Question {Math.min(currentIndex + 1, questions.length)} / {questions.length}
        </div>
      </div>

      <div className="interview-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
          <div className="robot-container" style={{ flex: 1 }}>
             <div className={`robot-avatar ${status === 'asking' ? 'talking' : ''}`}>🤖</div>
          </div>
          
          <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
            <h3 style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Interview Status</h3>
            <div style={{ flex: 1 }}>
              {status === 'initializing' && <p>Setting up interview environment...</p>}
              
              {(status === 'asking' || status === 'ready_to_listen' || status === 'listening') && currentIndex < questions.length && (
                <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', borderLeft: '4px solid var(--primary)', marginBottom: '1rem' }}>
                  <p style={{ fontSize: '0.85rem', color: '#60a5fa', marginBottom: '0.5rem', fontWeight: 'bold' }}>AI Interviewer</p>
                  <p>{questions[currentIndex]}</p>
                  {status === 'asking' && <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic', marginTop: '1rem', animation: 'pulse 1.5s infinite' }}>Speaking...</p>}
                </div>
              )}

              {isRecording && (
                 <div style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px' }}>
                   <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.5rem' }}>Your Answer (Live Transcript):</p>
                   <p style={{ fontStyle: 'italic' }}>{currentAnswer || "Listening..."}</p>
                 </div>
              )}

              {status === 'finished' && (
                <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                  <CheckCircle size={50} style={{ color: 'var(--accent)', marginBottom: '1rem' }} />
                  <h3>Interview Completed!</h3>
                  <p style={{ color: '#94a3b8', marginBottom: '1.5rem', fontSize: '0.9rem' }}>The AI has gathered all data.</p>
                  <button 
                    className="btn btn-primary" 
                    onClick={submitInterview} 
                    disabled={submitting}
                    style={{ width: '100%' }}
                  >
                    {submitting ? "Analyzing Results..." : "Submit & View Results"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="user-video-container">
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
          />
          <div style={{ position: 'absolute', bottom: '20px', left: '0', right: '0', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button 
              className={`btn ${isRecording ? 'btn-danger' : 'btn-primary'}`} 
              onClick={toggleRecording}
              disabled={status === 'asking' || status === 'finished'}
              style={{ borderRadius: '30px', padding: '1rem 2rem', boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}
            >
              {isRecording ? <><MicOff /> Stop Answering</> : <><Mic /> Start Answering</>}
            </button>
          </div>
          
          {isRecording && (
            <div style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(239, 68, 68, 0.9)', padding: '0.5rem 1rem', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 0 10px rgba(239, 68, 68, 0.5)' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'white', animation: 'pulse 1.5s infinite' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Recording</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewScreen;
