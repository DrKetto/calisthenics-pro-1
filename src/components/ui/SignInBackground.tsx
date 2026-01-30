'use client';
import React from 'react';

export const SignInBackground = () => {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-[#050505]">
      {/* Primary Glow - Top Left */}
      <div 
        className="absolute -top-[10%] -left-[10%] w-[70%] h-[70%] rounded-full opacity-20 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, transparent 70%)',
        }}
      />
      
      {/* Secondary Accent - Bottom Right */}
      <div 
        className="absolute -bottom-[10%] -right-[10%] w-[60%] h-[60%] rounded-full opacity-10 blur-[100px]"
        style={{
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, transparent 70%)',
        }}
      />
    </div>
  );
};