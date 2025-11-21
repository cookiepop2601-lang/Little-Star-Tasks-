import React, { useState, useEffect, useRef } from 'react';
import { Reward } from '../types';
import { Trophy, Sparkles } from 'lucide-react';

interface RewardWheelProps {
  rewards: Reward[];
  onWin: (reward: Reward) => void;
  cost: number;
  currentPoints: number;
}

const COLORS = ['#FFD93D', '#FF8400', '#4D96FF', '#6BCB77', '#FF6B6B', '#9A67EA'];

export const RewardWheel: React.FC<RewardWheelProps> = ({ rewards, onWin, cost, currentPoints }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);

  const wheelRewards = rewards.filter(r => r.isRandom);

  const handleSpin = () => {
    if (isSpinning || currentPoints < cost) return;
    if (wheelRewards.length === 0) return;

    setIsSpinning(true);
    
    // Determine winner based on simple probability (equal for now, or could use probability field)
    const winnerIndex = Math.floor(Math.random() * wheelRewards.length);
    const winner = wheelRewards[winnerIndex];
    
    // Calculate rotation
    // 360 / length = segment size
    // We want to land in the middle of a segment
    const segmentAngle = 360 / wheelRewards.length;
    const baseRotations = 5 * 360; // Spin at least 5 times
    // The landing angle needs to align with the pointer at the top (which is 0 degrees in CSS usually, but let's say we rotate the wheel)
    // If pointer is top, and we want segment i to be at top.
    // 0 is usually 3 o'clock in math, but in CSS transform rotate(0) is usually 12 o'clock if we start there.
    // Let's simplify: 
    // Target rotation = base + (360 - (winnerIndex * segmentAngle) - (segmentAngle / 2))
    
    const targetRotation = baseRotations + (360 - (winnerIndex * segmentAngle)); // Roughly land
    const finalRotation = rotation + targetRotation;

    setRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      onWin(winner);
    }, 3000); // Match CSS transition duration
  };

  if (wheelRewards.length === 0) {
    return (
      <div className="text-center p-8 bg-white/50 rounded-3xl">
        <p className="text-gray-500 font-cute text-xl">爸爸妈妈还没有设置转盘奖品哦~</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-64 h-64 md:w-80 md:h-80 mb-8">
        {/* Pointer */}
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20">
          <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-red-600 filter drop-shadow-lg"></div>
        </div>

        {/* Wheel */}
        <div 
          className="w-full h-full rounded-full border-8 border-white shadow-xl overflow-hidden transition-transform cubic-bezier(0.25, 0.1, 0.25, 1)"
          style={{ 
            transform: `rotate(${rotation}deg)`,
            transitionDuration: isSpinning ? '3s' : '0s'
          }}
        >
          {wheelRewards.map((reward, index) => {
            const angle = 360 / wheelRewards.length;
            return (
              <div
                key={reward.id}
                className="absolute w-full h-full top-0 left-0 origin-center flex items-start justify-center pt-4"
                style={{
                  transform: `rotate(${index * angle}deg)`,
                  backgroundColor: COLORS[index % COLORS.length],
                  clipPath: wheelRewards.length > 1 ? `polygon(50% 50%, 0 0, 100% 0)` : 'none' // Simplified slice
                }}
              >
                {/* Content container needs to be rotated back specifically or positioned carefully */}
                <div className="mt-6 text-white font-bold text-sm md:text-base max-w-[60px] text-center break-words drop-shadow-md" style={{ transform: wheelRewards.length > 1 ? `translateY(-10px)` : ''}}>
                  {reward.name}
                </div>
              </div>
            );
          })}
          {/* Center Cap */}
          <div className="absolute top-1/2 left-1/2 w-8 h-8 bg-white rounded-full transform -translate-x-1/2 -translate-y-1/2 z-10 shadow-md flex items-center justify-center">
            <div className="w-4 h-4 bg-brand-blue rounded-full"></div>
          </div>
        </div>
      </div>

      <button
        onClick={handleSpin}
        disabled={isSpinning || currentPoints < cost}
        className={`
          relative group px-10 py-4 rounded-full text-2xl font-cute text-white shadow-lg transform transition-all
          ${isSpinning || currentPoints < cost 
            ? 'bg-gray-300 cursor-not-allowed scale-95' 
            : 'bg-gradient-to-r from-brand-pink to-brand-orange hover:scale-105 hover:shadow-2xl active:scale-95 animate-pulse-fast'}
        `}
      >
        {isSpinning ? '抽奖中...' : `开始抽奖 (${cost}分)`}
        {!isSpinning && currentPoints >= cost && (
           <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-yellow-300 animate-bounce-slow" />
        )}
      </button>
      {currentPoints < cost && (
        <p className="mt-2 text-red-400 font-cute">积分不够哦，快去完成任务吧！</p>
      )}
    </div>
  );
};