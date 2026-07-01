import React from 'react';

const Input = React.forwardRef(({ className = '', icon, error, ...props }, ref) => {
  return (
    <div className="relative">
      {icon && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="text-gray-400">{icon}</span>
        </div>
      )}
      <input 
        ref={ref}
        className={`w-full ${icon ? 'pl-10' : 'px-4'} py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition duration-200 ${
          error ? 'border-red-400 bg-red-50' : 'border-gray-200'
        } ${className}`}
        {...props}
      />
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
