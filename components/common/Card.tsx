
import React from 'react';

// Fix: Extend HTMLAttributes to allow passing standard div props like onClick.
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => {
  return (
    <div className={`bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg p-6 ${className}`} {...props}>
      {children}
    </div>
  );
};

export default Card;
