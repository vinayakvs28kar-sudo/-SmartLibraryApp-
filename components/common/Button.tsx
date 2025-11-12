
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseClasses = "px-6 py-2 font-semibold text-white rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-500 focus:ring-blue-500 shadow-md hover:shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50',
    secondary: 'bg-cyan-600 hover:bg-cyan-500 focus:ring-cyan-500 shadow-md hover:shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50',
    danger: 'bg-red-600 hover:bg-red-500 focus:ring-red-500 shadow-md hover:shadow-lg shadow-red-500/30 hover:shadow-red-500/50',
  };

  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export default Button;
