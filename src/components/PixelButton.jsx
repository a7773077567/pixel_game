import React from 'react';

const PixelButton = ({ children, onClick, className = '', disabled, ...props }) => {
  return (
    <button 
      className={`pixel-btn ${className}`} 
      onClick={onClick} 
      disabled={disabled}
      style={{ opacity: disabled ? 0.5 : 1, pointerEvents: disabled ? 'none' : 'auto' }}
      {...props}
    >
      {children}
    </button>
  );
};

export default PixelButton;
