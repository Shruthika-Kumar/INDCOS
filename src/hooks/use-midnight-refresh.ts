import { useEffect } from 'react';

/**
 * Hook to automatically refresh the page at midnight
 * This ensures that the application loads new day's data
 */
export function useMidnightRefresh() {
  useEffect(() => {
    // Function to calculate milliseconds until midnight
    const getMsUntilMidnight = () => {
      const now = new Date();
      const midnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1, // next day
        0, 0, 0 // midnight (00:00:00)
      );
      return midnight.getTime() - now.getTime();
    };

    // Function to handle the refresh
    const scheduleRefresh = () => {
      const msUntilMidnight = getMsUntilMidnight();
      
      // Set timeout to refresh at midnight
      const timeoutId = setTimeout(() => {
        console.log('Midnight reached - refreshing page for new day data');
        window.location.reload();
      }, msUntilMidnight);

      // Return cleanup function to clear the timeout if component unmounts
      return () => clearTimeout(timeoutId);
    };

    // Initial scheduling
    const clearSchedule = scheduleRefresh();

    // Cleanup on unmount
    return clearSchedule;
  }, []);
}