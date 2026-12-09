import { useEffect, useRef, useState } from 'react';

export default function useFetch(loader, deps = [], refreshEvery = 0) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    let active = true;

    async function load(quietly) {
      if (!quietly) {
        setLoading(true);
        setError(null);
      }
      try {
        const result = await loaderRef.current();
        if (active) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (active && !quietly) {
          setError(err);
        }
      } finally {
        if (active && !quietly) {
          setLoading(false);
        }
      }
    }

    load(false);
    const timer = refreshEvery ? setInterval(() => load(true), refreshEvery) : null;

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [...deps, attempt, refreshEvery]);

  return { data, setData, loading, error, retry: () => setAttempt((count) => count + 1) };
}
