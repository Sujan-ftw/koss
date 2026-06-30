import { useState, useEffect } from 'react';

export function usePersonalization(user: { email: string; username: string; firstName?: string; fullName?: string; isGuest?: boolean; photoURL?: string } | null) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = currentTime.getHours();
  
  let greeting = 'Good Morning';
  let message = "Start your highest priority work while your focus is fresh.";
  
  if (hours >= 5 && hours < 12) {
    greeting = 'Good Morning';
    message = "Start your highest priority work while your focus is fresh.";
  } else if (hours >= 12 && hours < 17) {
    greeting = 'Good Afternoon';
    message = "You're halfway through the day. Let's keep the momentum.";
  } else if (hours >= 17 && hours < 21) {
    greeting = 'Good Evening';
    message = "Time to finish today's priorities and prepare tomorrow.";
  } else {
    greeting = 'Good Night';
    message = "Review your progress and plan for tomorrow.";
  }

  const name = user?.isGuest ? 'Guest' : (user?.firstName || user?.username || 'Guest');
  
  const formattedTime = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = currentTime.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return {
    currentTime,
    formattedTime,
    formattedDate,
    greeting: `${greeting}, ${name}`,
    rawGreeting: greeting,
    message,
    name,
    fullName: user?.fullName || name,
    isGuest: user?.isGuest || !user,
    photoURL: user?.photoURL || ''
  };
}
