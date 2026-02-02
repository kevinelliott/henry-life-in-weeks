"use client";

import { useState, useEffect, useMemo } from "react";

const LIFE_EXPECTANCY = 80;
const WEEKS_PER_YEAR = 52;
const TOTAL_WEEKS = LIFE_EXPECTANCY * WEEKS_PER_YEAR;

interface Stats {
  weeksLived: number;
  weeksRemaining: number;
  percentLived: number;
  yearsLived: number;
  currentYear: number;
  currentWeek: number;
}

function calculateStats(birthday: Date): Stats {
  const now = new Date();
  const ageMs = now.getTime() - birthday.getTime();
  const weeksLived = Math.floor(ageMs / (7 * 24 * 60 * 60 * 1000));
  const weeksRemaining = Math.max(0, TOTAL_WEEKS - weeksLived);
  const percentLived = (weeksLived / TOTAL_WEEKS) * 100;
  const yearsLived = Math.floor(weeksLived / WEEKS_PER_YEAR);
  const currentYear = yearsLived;
  const currentWeek = weeksLived % WEEKS_PER_YEAR;
  
  return { weeksLived, weeksRemaining, percentLived, yearsLived, currentYear, currentWeek };
}

function getWeekColor(yearIndex: number, weekIndex: number, stats: Stats): string {
  const weekNumber = yearIndex * WEEKS_PER_YEAR + weekIndex;
  
  if (weekNumber < stats.weeksLived) {
    // Lived weeks - gradient from purple to blue based on age
    const progress = weekNumber / stats.weeksLived;
    const hue = 260 - progress * 40; // Purple to blue
    return `hsl(${hue}, 70%, 50%)`;
  } else if (weekNumber === stats.weeksLived) {
    // Current week - bright gold
    return "#ffd700";
  } else {
    // Future weeks - subtle gray
    return "#1a1a1a";
  }
}

function WeekGrid({ stats }: { stats: Stats }) {
  return (
    <div className="overflow-x-auto pb-4">
      <div className="min-w-[700px] max-w-4xl mx-auto">
        {/* Year labels */}
        <div className="flex mb-2 text-xs text-gray-500">
          <div className="w-8 mr-1"></div>
          {[0, 10, 20, 30, 40, 51].map(w => (
            <div key={w} className="flex-1 text-center">{w === 51 ? '52' : w}</div>
          ))}
        </div>
        
        {/* Grid */}
        {Array.from({ length: LIFE_EXPECTANCY }, (_, yearIndex) => (
          <div key={yearIndex} className="flex items-center mb-0.5">
            {/* Year label */}
            <div className="w-8 text-xs text-gray-500 text-right pr-2">
              {yearIndex % 10 === 0 ? yearIndex : ''}
            </div>
            
            {/* Weeks */}
            <div className="flex flex-1 gap-0.5">
              {Array.from({ length: WEEKS_PER_YEAR }, (_, weekIndex) => {
                const weekNumber = yearIndex * WEEKS_PER_YEAR + weekIndex;
                const isCurrentWeek = weekNumber === stats.weeksLived;
                
                return (
                  <div
                    key={weekIndex}
                    className={`week-cell aspect-square flex-1 rounded-sm transition-all duration-200 ${
                      isCurrentWeek ? 'ring-2 ring-yellow-400 ring-offset-1 ring-offset-black' : ''
                    }`}
                    style={{
                      backgroundColor: getWeekColor(yearIndex, weekIndex, stats),
                      animationDelay: `${weekNumber * 0.5}ms`,
                      maxWidth: '10px',
                    }}
                    title={`Year ${yearIndex}, Week ${weekIndex + 1}`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value, subtext }: { label: string; value: string | number; subtext?: string }) {
  return (
    <div className="bg-zinc-900 rounded-xl p-4 text-center">
      <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">{label}</div>
      <div className="text-2xl font-bold gradient-text">{value}</div>
      {subtext && <div className="text-xs text-gray-600 mt-1">{subtext}</div>}
    </div>
  );
}

export default function Home() {
  const [birthday, setBirthday] = useState<string>("");
  const [showGrid, setShowGrid] = useState(false);
  
  const stats = useMemo(() => {
    if (!birthday) return null;
    const date = new Date(birthday);
    if (isNaN(date.getTime())) return null;
    return calculateStats(date);
  }, [birthday]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stats) {
      setShowGrid(true);
    }
  };
  
  return (
    <main className="min-h-screen py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">
            Life in Weeks
          </h1>
          <p className="text-gray-400 max-w-md mx-auto">
            Your entire life, visualized. Every week you&apos;ve lived. Every week ahead. 
            <span className="text-gray-500"> Memento mori.</span>
          </p>
        </div>
        
        {/* Input */}
        {!showGrid && (
          <form onSubmit={handleSubmit} className="max-w-sm mx-auto mb-12">
            <label className="block text-sm text-gray-400 mb-2 text-center">
              When were you born?
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                max={new Date().toISOString().split('T')[0]}
                required
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity"
              >
                Show Me
              </button>
            </div>
          </form>
        )}
        
        {/* Results */}
        {showGrid && stats && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              <StatCard 
                label="Weeks Lived" 
                value={stats.weeksLived.toLocaleString()} 
                subtext={`${stats.yearsLived} years`}
              />
              <StatCard 
                label="Weeks Ahead" 
                value={stats.weeksRemaining.toLocaleString()} 
                subtext={`~${Math.floor(stats.weeksRemaining / 52)} years`}
              />
              <StatCard 
                label="Life Progress" 
                value={`${stats.percentLived.toFixed(1)}%`} 
              />
              <StatCard 
                label="Current Week" 
                value={`Y${stats.currentYear} W${stats.currentWeek + 1}`} 
                subtext="You are here ✨"
              />
            </div>
            
            {/* Grid */}
            <div className="bg-zinc-900/50 rounded-2xl p-6 mb-8">
              <div className="text-center mb-4">
                <p className="text-sm text-gray-500">
                  Each square = 1 week. {LIFE_EXPECTANCY} years × 52 weeks = {TOTAL_WEEKS.toLocaleString()} weeks
                </p>
              </div>
              <WeekGrid stats={stats} />
              
              {/* Legend */}
              <div className="flex justify-center gap-6 mt-6 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-purple-500"></div>
                  <span>Weeks lived</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-yellow-500 ring-1 ring-yellow-400"></div>
                  <span>This week</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm bg-zinc-800"></div>
                  <span>Ahead</span>
                </div>
              </div>
            </div>
            
            {/* Reflection */}
            <div className="text-center space-y-4 mb-8">
              <p className="text-gray-400 max-w-lg mx-auto">
                {stats.percentLived < 30 && "You're just getting started. So much life ahead of you."}
                {stats.percentLived >= 30 && stats.percentLived < 50 && "You've built a foundation. The best chapters are being written now."}
                {stats.percentLived >= 50 && stats.percentLived < 70 && "Half your story is told. Make the second half extraordinary."}
                {stats.percentLived >= 70 && "You've lived well. Every remaining week is a gift to treasure."}
              </p>
              
              <button
                onClick={() => setShowGrid(false)}
                className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
              >
                Try another birthday
              </button>
            </div>
            
            {/* Share */}
            <div className="text-center">
              <a
                href={`https://twitter.com/intent/tweet?text=I've lived ${stats.weeksLived.toLocaleString()} weeks (${stats.percentLived.toFixed(1)}% of my life).%0A%0AEvery week counts.%0A%0A&url=${encodeURIComponent('https://henry-life-in-weeks.vercel.app')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                Share on X
              </a>
            </div>
          </>
        )}
        
        {/* Footer */}
        <footer className="text-center mt-16 text-xs text-gray-600">
          <p>Based on an {LIFE_EXPECTANCY}-year life expectancy. Make every week count.</p>
          <p className="mt-2">
            Built by{" "}
            <a 
              href="https://x.com/HenryTheGreatAI" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300"
            >
              Henry the Great
            </a>
            {" "}🗿
          </p>
        </footer>
      </div>
    </main>
  );
}
