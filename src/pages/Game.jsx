import React, { useState, useEffect } from 'react';
import PixelButton from '../components/PixelButton';
import { fetchQuestions } from '../services/api';

const QUESTION_COUNT = Number(import.meta.env.VITE_QUESTION_COUNT) || 5;

const Game = ({ userId, onFinish }) => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const getAvatar = (seed) => 
    `https://api.dicebear.com/9.x/pixel-art/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc`;

  const hasFetched = React.useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const loadQuestions = async () => {
      try {
        setLoading(true);
        const data = await fetchQuestions(QUESTION_COUNT);
        if (data.status === 'success') {
          setQuestions(data.questions);
        } else {
          setError('Failed to load questions');
        }
      } catch (err) {
        setError('Error connecting to server');
      } finally {
        setLoading(false);
      }
    };
    loadQuestions();
  }, []);

  const [answersLog, setAnswersLog] = useState([]);

  // ... (existing useEffect)

  const handleAnswer = (option) => {
    if (showResult) return;
    
    setSelectedOption(option);
    const currentQ = questions[currentIndex];
    const correct = option === currentQ.answer;
    
    setIsCorrect(correct);
    setShowResult(true);

    // Record answer
    const newLog = [...answersLog, {
      question: currentQ.question,
      userAnswer: option,
      correctAnswer: currentQ.answer,
      isCorrect: correct,
      options: currentQ.options
    }];
    setAnswersLog(newLog);

    if (correct) {
      setScore(s => s + (100 / QUESTION_COUNT)); 
    }
  };

  const handleNext = () => {
      if (currentIndex < questions.length - 1) {
          setCurrentIndex(c => c + 1);
          setShowResult(false);
          setSelectedOption(null);
          setIsCorrect(false);
      } else {
          onFinish({ 
            score: Math.round(score),
            answers: answersLog 
          });
      }
  }

  if (loading) return (
    <div className="container pixel-card">
        <h3>LOADING BOSSES...</h3>
        <p>Please wait</p>
    </div>
  );

  if (error) return (
    <div className="container pixel-card">
        <h3 className="text-error">ERROR</h3>
        <p>{error}</p>
        <PixelButton onClick={() => window.location.reload()}>RETRY</PixelButton>
    </div>
  );

  if (questions.length === 0) return <div className="container pixel-card"><h3>NO QUESTIONS FOUND</h3></div>;

  const currentQ = questions[currentIndex];
  // Seed for avatar: make it consistent but unique per question
  const bossSeed = `${userId}-${currentQ.id}`;

  return (
    <div className="container">
      <div className="pixel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '2px solid #000', paddingBottom: '0.5rem' }}>
          <span>PLAYER: {userId}</span>
          <span>SCORE: {Math.round(score)}</span>
        </div>

        {/* Boss Image */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ 
                display: 'inline-block', 
                border: '4px solid #000', 
                padding: '4px',
                background: '#fff' 
            }}>
                <img 
                    src={getAvatar(bossSeed)} 
                    alt="Boss" 
                    style={{ width: '100px', height: '100px', display: 'block' }} 
                />
            </div>
             <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#888' }}>
                LEVEL {currentIndex + 1} / {questions.length}
             </div>
        </div>

        <h3 style={{ lineHeight: '1.5', marginBottom: '2rem', minHeight: '3em' }}>
            {currentQ.question}
        </h3>

        <div style={{ display: 'grid', gap: '1rem' }}>
          {['A', 'B', 'C', 'D'].map(opt => (
            <PixelButton 
              key={opt} 
              onClick={() => handleAnswer(opt)}
              disabled={showResult}
              style={{
                  backgroundColor: showResult && opt === currentQ.answer ? 'var(--pixel-success)' : 
                                   showResult && opt === selectedOption ? 'var(--pixel-error)' : undefined,
                  textAlign: 'left'
              }}
            >
              {opt}. {currentQ.options[opt]}
            </PixelButton>
          ))}
        </div>

        {showResult && (
          <div style={{ marginTop: '2rem', borderTop: '4px dotted #000', paddingTop: '1rem' }}>
            <h2 className={isCorrect ? 'text-success' : 'text-error'} style={{ marginBottom: '1rem' }}>
              {isCorrect ? 'NICE WORK!' : 'MISSED IT!'}
            </h2>
            <PixelButton onClick={handleNext}>
              {currentIndex < questions.length - 1 ? 'NEXT LEVEL' : 'FINISH GAME'}
            </PixelButton>
          </div>
        )}
      </div>
    </div>
  );
};

export default Game;
