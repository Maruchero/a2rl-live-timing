import { useState, useEffect, useRef } from 'react';

export function useLiveTiming() {
  const [session, setSessionState] = useState(null);
  const [availableSessions, setAvailableSessions] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [laps, setLaps] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Track if the user manually selected a session
  const userSelectedRef = useRef(false);

  const setSession = (val) => {
    userSelectedRef.current = true;
    setSessionState(val);
  };

  // Session Data & Background Scan
  useEffect(() => {
    let active = true;
    
    // Function to fetch available sessions
    const fetchSession = async () => {
      try {
        const res = await fetch('/api/sessions');
        if (!res.ok) throw new Error('Failed to fetch sessions');
        const data = await res.json();
        if (active) {
          data.sort((a, b) => new Date(b.firstLap) - new Date(a.firstLap));
          setAvailableSessions(data);
          
          setSessionState(prev => {
            // If the user hasn't manually selected a session, auto-switch to the latest one
            if (!userSelectedRef.current && data.length > 0) {
              return data[0].sid;
            }
            // Otherwise keep their selection (or set initial if still null)
            return prev ? prev : (data.length > 0 ? data[0].sid : null);
          });
          
          setError(null);
        }
      } catch (err) {
        if (active) setError(err.message);
      }
    };

    // 1. All clients fetch session data once when they connect
    fetchSession();

    let scanTimer;
    
    // Function to trigger the scanner on the backend
    const triggerScan = async (startSid = 2340) => {
      if (!active) return;
      try {
        const res = await fetch(`/api/scan?startSid=${startSid}`);
        const data = await res.json();
        
        // If status is 'ignored', this client is NOT the scanner. We do nothing.
        // If status is 'partial', this client IS the scanner.
        if (data.status === 'partial') {
          // Fetch updated session list for the UI
          await fetchSession();
          
          if (data.nextSid) {
            scanTimer = setTimeout(() => {
              if (active) triggerScan(data.nextSid);
            }, 1000); // 1-second delay between requests
          }
        } else if (data.status === 'done') {
          // Scan finished, do one final fetch
          await fetchSession();
        }
      } catch (err) {
        console.error("Scanner error:", err);
      }
    };
    
    // 2. Try to start the scan
    triggerScan();
    
    // Set up a recurring scan every 15 minutes (900000 ms) for testing
    // TODO: To roll this back to twice a day, change 900000 to 43200000 (12 hours)
    const recurringScanInterval = setInterval(() => {
      if (active) triggerScan();
    }, 900000);
    
    return () => {
      active = false;
      clearTimeout(scanTimer);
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
    // 30 seconds = 30,000 milliseconds
    const lapsInterval = setInterval(fetchLaps, 30000);
    return () => {
      isMounted = false;
      clearInterval(lapsInterval);
    };
  }, [session]);

  return { session, setSession, availableSessions, participants, laps, error, loading };
}
