import { useState, useEffect } from 'react';

export function useLiveTiming() {
  const [session, setSession] = useState(null);
  const [availableSessions, setAvailableSessions] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [laps, setLaps] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Poll Session Info (every 10 seconds)
  useEffect(() => {
    let isMounted = true;
    const fetchSession = async () => {
      try {
        const res = await fetch('/sessions.json');
        if (!res.ok) throw new Error('Failed to fetch sessions');
        const data = await res.json();
        if (isMounted) {
          data.sort((a, b) => new Date(b.firstLap) - new Date(a.firstLap));
          setAvailableSessions(data);
          setSession(prev => prev ? prev : (data.length > 0 ? data[0].sid : null));
          setError(null);
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      }
    };

    fetchSession();
    const sessionInterval = setInterval(fetchSession, 10000000);
    return () => {
      isMounted = false;
      clearInterval(sessionInterval);
    };
  }, []);

  // Poll Participants (every 10000 seconds)
  useEffect(() => {
    if (!session) return;
    let isMounted = true;

    const fetchParticipants = async () => {
      try {
        const res = await fetch(`/api/live/participants/${session}`);
        if (!res.ok) throw new Error('Failed to fetch participants data');
        const data = await res.json();
        if (isMounted) {
          setParticipants(data.data || []);
          setError(null);
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      }
    };

    fetchParticipants();
    // 10000 seconds = 10,000,000 milliseconds
    const partInterval = setInterval(fetchParticipants, 10000000);
    return () => {
      isMounted = false;
      clearInterval(partInterval);
    };
  }, [session]);

  // Poll Laps (every 5 seconds)
  useEffect(() => {
    if (!session) return;
    let isMounted = true;

    const fetchLaps = async () => {
      try {
        const res = await fetch(`/api/live/laps/${session}`);
        if (!res.ok) throw new Error('Failed to fetch laps data');
        const data = await res.json();
        if (isMounted) {
          setLaps(data.data || []);
          setLoading(false); // Stop loading indicator once laps are loaded
          setError(null);
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      }
    };

    fetchLaps();
    // 5 seconds = 5,000 milliseconds
    const lapsInterval = setInterval(fetchLaps, 5000);
    return () => {
      isMounted = false;
      clearInterval(lapsInterval);
    };
  }, [session]);

  return { session, setSession, availableSessions, participants, laps, error, loading };
}
