import React, { useEffect, useState } from 'react';
import PixelButton from '../components/PixelButton';
import { submitScore } from '../services/api';

const Result = ({ score, userId, onRestart }) => {
  const [submitting, setSubmitting] = useState(true);
  const [submitError, setSubmitError] = useState(null);
  
  const PASS_THRESHOLD = Number(import.meta.env.VITE_PASS_THRESHOLD) || 3;
  const questionCount = Number(import.meta.env.VITE_QUESTION_COUNT) || 5;
  const pointsPerQ = 100 / questionCount;
  
  // Calculate pass status with small tolerance for float math
  const passed = score >= (PASS_THRESHOLD * pointsPerQ - 0.1);

  const hasSubmitted = React.useRef(false);

  useEffect(() => {
    let mounted = true;
    const save = async () => {
      if (hasSubmitted.current) return;
      hasSubmitted.current = true;
      
      try {
        await submitScore({
          id: userId,
          score: score,
          passed: passed
        });
        if (mounted) setSubmitting(false);
      } catch (err) {
        if (mounted) {
            setSubmitError('Failed to save score!');
            setSubmitting(false);
        }
      }
    };
    save();
    return () => mounted = false;
  }, []);

  return (
    <div className="container">
      <div className="pixel-card">
        <h1 style={{ textShadow: '4px 4px 0 #000', marginBottom: '2rem' }}>GAME OVER</h1>
        
        <div style={{ margin: '2rem 0', fontSize: '1.2rem' }}>
          <p>PLAYER: {userId}</p>
          <div style={{ fontSize: '2rem', marginTop: '1rem', color: 'var(--pixel-accent)' }}>
            SCORE: {Math.round(score)}
          </div>
        </div>

        <div style={{ 
            padding: '2rem', 
            border: '4px solid #000', 
            background: passed ? '#d4fcd4' : '#fcd4d4',
            color: '#000',
            marginBottom: '2rem'
        }}>
           {passed ? (
               <div className="shake">
                   <h2 style={{ color: '#00aa00' }}>SUCCESS!</h2>
                   <p>YOU PASSED THE CHALLENGE</p>
               </div>
           ) : (
               <div>
                   <h2 style={{ color: '#aa0000' }}>FAILED</h2>
                   <p>REQUIRED: {PASS_THRESHOLD} CORRECT</p>
               </div>
           )}
        </div>

        <div style={{ minHeight: '50px' }}>
            {submitting && <p>SAVING PROGRESS...</p>}
            {submitError && <p className="text-error">{submitError}</p>}
        </div>

        {!submitting && (
            <PixelButton onClick={onRestart}>
                PLAY AGAIN
            </PixelButton>
        )}
      </div>
    </div>
  );
};

export default Result;
