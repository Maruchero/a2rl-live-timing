import { useState, useEffect } from 'react';

export function useLiveTiming() {
  const [session, setSession] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [laps, setLaps] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchSession = async () => {
      try {
        const res = await fetch('/api/live/session-info');
        if (!res.ok) throw new Error('Failed to fetch session');
        const data = await res.json();
        if (isMounted) {
          setSession(data.sid);
          setError(null);
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      }
    };

    fetchSession();
    const sessionInterval = setInterval(fetchSession, 10000);
    return () => {
      isMounted = false;
      clearInterval(sessionInterval);
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    let isMounted = true;

    const fetchData = async () => {
      try {
        const [partRes, lapsRes] = await Promise.all([
          fetch(`/api/live/participants/${session}`),
          fetch(`/api/live/laps/${session}`)
        ]);

        if (!partRes.ok || !lapsRes.ok) {
          throw new Error('Failed to fetch timing data');
        }

        const partData = await partRes.json();
        const lapsData = await lapsRes.json();

        if (isMounted) {
          setParticipants(partData.data || []);
          setLaps(lapsData.data || []);
          setError(null);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      }
    };

    fetchData();
    const dataInterval = setInterval(fetchData, 2000);
    return () => {
      isMounted = false;
      clearInterval(dataInterval);
    };
  }, [session]);

  return { session, participants, laps, error, loading };
}
