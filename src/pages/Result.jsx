import React, { useEffect, useState } from 'react';
import PixelButton from '../components/PixelButton';
import { submitScore } from '../services/api';

const Result = ({ score, userId, reviewData, onRestart }) => {
  const [submitting, setSubmitting] = useState(true);
  const [submitError, setSubmitError] = useState(null);
  const [showReview, setShowReview] = useState(false);
  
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
        // Enforce a hard client-side timeout of 5 seconds
        const submissionPromise = submitScore({
          id: userId,
          score: score,
          passed: passed
        });
        
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Request timed out')), 5000)
        );

        await Promise.race([submissionPromise, timeoutPromise]);
        
        if (mounted) setSubmitting(false);
      } catch (err) {
        if (mounted) {
            console.error(err);
            setSubmitError('Failed to save score! (You can still review)');
            setSubmitting(false);
        }
      }
    };
    save();
    return () => mounted = false;
  }, []);

  // Failsafe: Force stop submitting after 6 seconds no matter what
  useEffect(() => {
    const timer = setTimeout(() => {
        setSubmitting(false);
    }, 6000);
    return () => clearTimeout(timer);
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                <PixelButton onClick={() => setShowReview(!showReview)} style={{ backgroundColor: '#555' }}>
                    {showReview ? 'HIDE REVIEW' : 'REVIEW ANSWERS'}
                </PixelButton>
                
                {showReview && (
                    <div style={{ 
                        textAlign: 'left', 
                        width: '100%', 
                        marginTop: '1rem',
                        maxHeight: '400px',
                        overflowY: 'auto',
                        border: '2px solid #000',
                        padding: '1rem',
                        backgroundColor: '#2a2a35'
                    }}>
                        {reviewData && reviewData.map((item, index) => (
                            <div key={index} style={{ marginBottom: '1.5rem', borderBottom: '1px dashed #666', paddingBottom: '1rem' }}>
                                <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#aaa' }}>Q{index + 1}: {item.question}</p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                                    <span style={{ color: item.isCorrect ? 'var(--pixel-success)' : 'var(--pixel-error)' }}>
                                        YOU: {item.userAnswer}) {item.options[item.userAnswer]}
                                    </span>
                                </div>
                                {!item.isCorrect && (
                                    <div style={{ fontSize: '0.8rem', color: 'var(--pixel-success)', marginTop: '0.2rem' }}>
                                        ANS: {item.correctAnswer}) {item.options[item.correctAnswer]}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <PixelButton onClick={onRestart}>
                    PLAY AGAIN
                </PixelButton>
            </div>
        )}
      </div>
    </div>
  );
};

export default Result;
