const Interview = require("../models/InterviewModel");

const calculateScores = (transcript, role = "") => {
  if (!transcript || transcript.length === 0) {
    return {
      confidenceScore: 0,
      technicalScore: 0,
      communicationScore: 0,
      vocabularyScore: 0,
      relevanceScore: 0,
      overallScore: 0,
      feedback: "You did not answer any questions."
    };
  }

  let totalWords = 0;
  let fillerWords = 0;
  let technicalKeywordsMatch = 0;
  const uniqueWords = new Set();
  
  const techWords = {
    'Software Engineer': ["react", "node", "javascript", "code", "architecture", "solve", "bug", "scale"],
    'Data Analyst': ["data", "sql", "analysis", "insight", "dataset", "clean", "model", "dashboard"],
    'Product Manager': ["roadmap", "metrics", "stakeholders", "users", "prioritize", "kpi", "agile", "strategy"],
    'Frontend Developer': ["css", "react", "html", "dom", "performance", "accessibility", "responsive", "component"],
    'Backend Developer': ["api", "database", "sql", "rest", "server", "migration", "auth", "scalable"],
    'Full Stack Developer': ["react", "node", "state", "backend", "frontend", "ci/cd", "deployment", "full"],
    'DevOps Engineer': ["docker", "kubernetes", "pipeline", "deploy", "infrastructure", "server", "downtime", "cloud"],
    'UI/UX Designer': ["design", "user", "prototype", "wireframe", "accessibility", "feedback", "figma", "experience"]
  };

  const currentRoleTechWords = techWords[role] || techWords['Software Engineer'];
  const fillers = ["um", "uh", "like", "you know", "basically", "so", "actually", "literally"];

  transcript.forEach((qa) => {
    if (!qa.answer) return;
    const answerLower = qa.answer.toLowerCase();
    const words = answerLower.replace(/[^\w\s]|_/g, "").split(/\s+/).filter(w => w.length > 0);
    totalWords += words.length;

    words.forEach(word => {
      uniqueWords.add(word);
      if (fillers.includes(word)) fillerWords++;
      if (currentRoleTechWords.includes(word)) technicalKeywordsMatch++;
    });
  });

  if (totalWords < 15) {
    return {
      confidenceScore: 10,
      technicalScore: 10,
      communicationScore: 10,
      vocabularyScore: 10,
      relevanceScore: 10,
      overallScore: 10,
      feedback: "Your answers were extremely brief. Please elaborate more to provide a better assessment of your skills."
    };
  }

  let vocalRatio = uniqueWords.size / totalWords;
  let vocabularyScore = Math.min(100, Math.round(vocalRatio * 150));

  let relevanceScore = Math.min(100, Math.round(technicalKeywordsMatch * 20));

  let technicalScore = Math.min(100, Math.round((relevanceScore + (totalWords / 2)) / 1.5));

  let fillerRatio = fillerWords / totalWords;
  let communicationScore = Math.max(0, Math.min(100, Math.round(100 - (fillerRatio * 300))));
  if (totalWords < 30) communicationScore -= 20;

  let avgWordsPerQ = totalWords / transcript.length;
  let confidenceScore = Math.max(0, Math.min(100, Math.round(100 - (fillerRatio * 200) - (avgWordsPerQ < 10 ? 30 : 0))));

  confidenceScore = Math.max(10, confidenceScore);
  technicalScore = Math.max(10, technicalScore);
  communicationScore = Math.max(10, Math.min(100, communicationScore));
  vocabularyScore = Math.max(10, vocabularyScore);
  relevanceScore = Math.max(10, relevanceScore);

  const overallScore = Math.round((confidenceScore + technicalScore + communicationScore + vocabularyScore + relevanceScore) / 5);

  let feedback = "";
  if (fillerRatio > 0.05) feedback += "Try to reduce filler words (like 'um', 'uh', 'like') to sound more confident. ";
  else feedback += "You spoke with excellent clarity without filler words! ";
  
  if (relevanceScore > 60) feedback += "Your technical knowledge and relevance to the role was solid. ";
  else feedback += "Brush up on technical keywords specific to your role. Try to explicitly mention industry standard tools and concepts. ";
  
  if (totalWords < 50) feedback += "For future interviews, try expanding on your answers a bit more to provide a deeper look at your expertise.";

  return {
    confidenceScore,
    technicalScore,
    communicationScore,
    vocabularyScore,
    relevanceScore,
    overallScore,
    feedback: feedback.trim()
  };
};

const saveInterview = async (req, res) => {
  try {
    const { role, difficulty, rounds, transcript } = req.body;

    const scoresAndFeedback = calculateScores(transcript || [], role);

    const interview = await Interview.create({
      user: req.user._id,
      role,
      difficulty,
      rounds,
      transcript,
      scores: {
        confidenceScore: scoresAndFeedback.confidenceScore,
        technicalScore: scoresAndFeedback.technicalScore,
        communicationScore: scoresAndFeedback.communicationScore,
        vocabularyScore: scoresAndFeedback.vocabularyScore,
        relevanceScore: scoresAndFeedback.relevanceScore,
        overallScore: scoresAndFeedback.overallScore,
      },
      feedback: scoresAndFeedback.feedback,
    });

    res.status(201).json(interview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(interviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (interview && interview.user.toString() === req.user._id.toString()) {
      res.json(interview);
    } else {
      res.status(404).json({ message: "Interview not found or unauthorized" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  saveInterview,
  getInterviews,
  getInterviewById,
};
