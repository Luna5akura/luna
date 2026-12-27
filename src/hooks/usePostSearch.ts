import { useEffect, useRef, useState } from 'react';
import type { ContentMatch } from '@/lib/search.worker';

interface SearchResponse {
  term: string;
  matches: Record<string, ContentMatch>;
}

// A quick close/reopen should reuse the index. Release it after a minute away.
let idleWorker: Worker | undefined;
let expiry: number | undefined;

function acquireWorker() {
  window.clearTimeout(expiry);
  const worker = idleWorker ?? new Worker(new URL('../lib/search.worker.ts', import.meta.url), { type: 'module' });
  idleWorker = undefined;
  return worker;
}

function releaseWorker(worker: Worker) {
  worker.onmessage = null;
  worker.onerror = null;
  idleWorker?.terminate();
  window.clearTimeout(expiry);
  idleWorker = worker;
  expiry = window.setTimeout(() => {
    worker.terminate();
    idleWorker = undefined;
  }, 60_000);
}

export function usePostSearch(term: string, titles: Map<string, number>) {
  const worker = useRef<Worker>();
  const [response, setResponse] = useState<SearchResponse>();
  const [failed, setFailed] = useState(false);

  useEffect(() => () => {
    if (worker.current) releaseWorker(worker.current);
    worker.current = undefined;
  }, []);

  useEffect(() => {
    if (!term || failed) return;

    const timer = window.setTimeout(() => {
      if (!worker.current) {
        try {
          const search = acquireWorker();
          search.onmessage = ({ data }: MessageEvent<SearchResponse>) => setResponse(data);
          search.onerror = () => {
            search.terminate();
            worker.current = undefined;
            setFailed(true);
          };
          worker.current = search;
        } catch {
          setFailed(true);
          return;
        }
      }
      worker.current.postMessage({ term, titles: new Set(titles.keys()) });
    }, worker.current || idleWorker ? 45 : 150);
    return () => window.clearTimeout(timer);
  }, [term, titles, failed]);

  const matches = response?.term === term ? response.matches : undefined;
  return { matches, failed, loading: Boolean(term && !failed && !matches) };
}
