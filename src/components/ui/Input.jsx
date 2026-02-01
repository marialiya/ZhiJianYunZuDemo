import React from 'react';

export function Input({ 
  placeholder = '', 
  defaultValue = '', 
  onChange, 
  className = '', 
  ...props 
}) {
  return (
    <input
      type="text"
      className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${className}`}
      placeholder={placeholder}
      defaultValue={defaultValue}
      onChange={onChange}
      {...props}
    />
  );
}

