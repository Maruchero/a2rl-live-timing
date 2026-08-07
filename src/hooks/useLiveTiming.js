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
    const sessionInterval = setInterval(fetchSession, 10000); // fixed the 10000000ms delay to 10s based on comment
    return () => {
      isMounted = false;
      clearInterval(sessionInterval);
    };
  }, []);

  // Trigger Background Session Scan
  useEffect(() => {
    let active = true;
    const triggerScan = async (startSid = 2340) => {
      if (!active) return;
      try {
        const res = await fetch(`/api/scan?startSid=${startSid}`);
        const data = await res.json();
        
        // If scan was partial, trigger another request for the next chunk
        if (data.status === 'partial' && data.nextSid) {
          setTimeout(() => {
            if (active) triggerScan(data.nextSid);
          }, 1000); // 1-second delay between requests to be polite
        }
      } catch (err) {
        console.error("Scanner error:", err);
      }
    };
    
    // Start initial scan
    triggerScan();
    
    // Set up a recurring scan every 15 minutes (900000 ms) for testing
    // TODO: To roll this back to twice a day, change 900000 to 43200000 (12 hours)
    const recurringScanInterval = setInterval(() => {
      if (active) triggerScan();
    }, 900000);
    
    return () => {
      active = false;
      clearInterval(recurringScanInterval);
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
