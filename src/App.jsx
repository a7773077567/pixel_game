import React, { useState } from 'react';
import Home from './pages/Home';
import Game from './pages/Game';
import Result from './pages/Result';

function App() {
  const [gameState, setGameState] = useState('home'); // home, game, result
  const [userId, setUserId] = useState('');
  const [finalScore, setFinalScore] = useState(0);

  const [reviewData, setReviewData] = useState([]);

  const startGame = (id) => {
    setUserId(id);
    setGameState('game');
    setReviewData([]); // Reset review data
  };

  const finishGame = ({ score, answers }) => {
    setFinalScore(score);
    setReviewData(answers);
    setGameState('result');
  };

  const restartGame = () => {
      // Return to home to allow ID change or just reset?
      setGameState('home');
  };

  return (
    <div className="app">
      {gameState === 'home' && <Home onStart={startGame} />}
      {gameState === 'game' && <Game userId={userId} onFinish={finishGame} />}
      {gameState === 'result' && <Result score={finalScore} userId={userId} reviewData={reviewData} onRestart={restartGame} />}
    </div>
  );
}

export default App;
