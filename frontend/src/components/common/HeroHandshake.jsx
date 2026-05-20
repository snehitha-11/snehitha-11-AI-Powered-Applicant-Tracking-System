import React from 'react';

export default function HeroHandshake() {
  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden group">
      {/* Dark blue gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B1021] via-[#1A2649] to-[#0A1930]" />

      {/* Blurred abstract shapes for depth */}
      <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-600 rounded-full mix-blend-screen filter blur-[60px] opacity-30 animate-pulse" />
      <div className="absolute bottom-10 -right-10 w-56 h-56 bg-indigo-600 rounded-full mix-blend-screen filter blur-[80px] opacity-40 animate-pulse" style={{ animationDelay: '2s' }} />

      {/* Floating particles/light dots */}
      <div className="absolute inset-0">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white opacity-20"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 4 + 1}px`,
              height: `${Math.random() * 4 + 1}px`,
              animation: `float ${Math.random() * 5 + 5}s linear infinite`,
              animationDelay: `-${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Handshake Container with soft glow */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Large Handshake Icon with Top-Down Scroll/Float Animation */}
        <div className="relative z-10 w-48 h-48 md:w-56 md:h-56 rounded-full flex items-center justify-center animate-[floatTopDown_4s_ease-in-out_infinite]">
          <img 
            src="/handshake_icon.png" 
            alt="Handshake Icon" 
            className="w-32 h-32 md:w-40 md:h-40 drop-shadow-[0_0_15px_rgba(84,121,209,0.5)] object-contain"
          />
        </div>
      </div>

      {/* Custom keyframes for floating animations */}
      <style>{`
        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); opacity: 0; }
          20% { opacity: 0.5; }
          80% { opacity: 0.5; }
          100% { transform: translateY(-100px) rotate(360deg); opacity: 0; }
        }
        @keyframes floatTopDown {
          0% { transform: translateY(-20px); }
          50% { transform: translateY(20px); }
          100% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
}
