"use client";

import { useEffect, useState } from 'react';

export function EventTimer({ initialTime }: { initialTime: number }) {
  const [time, setTime] = useState(initialTime);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  function formatTime(seconds: number): string {
    if (seconds < 0) return 'Is on: ' + seconds * -1 + ' seconds';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    let result = '';
    if (hours > 0) result += `${hours}h `;
    if (minutes > 0) result += `${minutes}m `;
    result += `${secs}s`;

    return 'Before: ' + result;
  }

  return <span>{formatTime(time)}</span>;
}