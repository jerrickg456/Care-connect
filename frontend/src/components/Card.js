import React from 'react';

const Card = ({
  children,
  className = '',
  padding = 'medium',
  shadow = 'medium',
  hover = false,
  ...props
}) => {
  const paddingClasses = {
    small: 'p-4',
    medium: 'p-6',
    large: 'p-8',
    none: 'p-0'
  };

  const shadowClasses = {
    none: 'shadow-none',
    small: 'shadow-sm',
    medium: 'shadow-lg',
    large: 'shadow-xl'
  };

  const hoverClasses = hover ? 'hover:shadow-xl transition-shadow duration-200' : '';

  return (
    <div
      className={`
        bg-white rounded-xl border border-gray-100
        ${paddingClasses[padding]}
        ${shadowClasses[shadow]}
        ${hoverClasses}
        ${className}
      `}
      data-testid="card"
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;