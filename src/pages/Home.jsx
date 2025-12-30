import React, { useState } from 'react';
import PixelButton from '../components/PixelButton';

const Home = ({ onStart }) => {
  const [id, setId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (id.trim()) {
      onStart(id.trim());
    }
  };

  return (
    <div className="container">
      <div className="pixel-card">
        <h1 style={{ 
            color: 'var(--pixel-primary)', 
            lineHeight: '1.5',
            textShadow: '4px 4px 0 #000' 
        }}>
          PIXEL QUIZ<br/>CHALLENGE
        </h1>
        <div style={{ margin: '2rem 0' }}>
            <p>Please enter your ID to begin.</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            className="pixel-input"
            placeholder="ENTER YOUR ID"
            value={id}
            onChange={(e) => setId(e.target.value)}
            autoFocus
          />
          <PixelButton type="submit" disabled={!id.trim()}>
            START GAME
          </PixelButton>
        </form>
      </div>
    </div>
  );
};

export default Home;
