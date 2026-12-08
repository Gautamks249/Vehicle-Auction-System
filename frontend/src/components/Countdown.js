import React, { useEffect, useState } from 'react';

// Countdown component
// Props:
// - endTime: Date | string | number (ISO string or timestamp)
// - className: optional string for styling
function Countdown({ endTime, className = '' }) {
  const parseTime = (t) => {
    if (!t) return null;
    if (typeof t === 'number') return new Date(t);
    if (typeof t === 'string') return new Date(t);
    if (t instanceof Date) return t;
    return new Date(t);
  };

  const end = parseTime(endTime);
  const getRemaining = () => {
    if (!end) return 0;
    return Math.max(0, end.getTime() - Date.now());
  };

  const [msLeft, setMsLeft] = useState(getRemaining());

  useEffect(() => {
    setMsLeft(getRemaining());
    const iv = setInterval(() => setMsLeft(getRemaining()), 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endTime]);

  if (!end) return null;

  const secs = Math.floor(msLeft / 1000);
  const days = Math.floor(secs / (24 * 3600));
  const hours = Math.floor((secs % (24 * 3600)) / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const seconds = secs % 60;

  const pad = (n) => String(n).padStart(2, '0');

  const label = msLeft <= 0 ? 'Auction ended' : (
    `${days > 0 ? `${days}d ` : ''}${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  );

  return (
    <div className={`countdown ${className}`.trim()} title={end.toString()}>
      <span className="countdown-label">{label}</span>
    </div>
  );
}

export default Countdown;
