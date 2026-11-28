import type { StrengthResult } from './strength';

export interface StrengthRequest {
  id: number;
  sample: string;
}

export interface StrengthResponse {
  id: number;
  result?: StrengthResult;
}

type Complete = (result?: StrengthResult) => void;

const timeoutMs = 15_000;
let worker: Worker | undefined;
let nextId = 0;
const pending = new Map<number, Complete>();

function stopWorker(instance: Worker) {
  if (worker !== instance) return;
  instance.terminate();
  worker = undefined;
  for (const complete of pending.values()) complete();
}

function getWorker(): Worker {
  if (worker) return worker;
  const instance = new Worker(new URL('./strength.worker.ts', import.meta.url), { type: 'module' });
  instance.onmessage = ({ data }: MessageEvent<StrengthResponse>) => {
    if (worker === instance) pending.get(data.id)?.(data.result);
  };
  instance.onerror = () => stopWorker(instance);
  instance.onmessageerror = () => stopWorker(instance);
  worker = instance;
  return instance;
}

/** Keep the dictionaries warm between estimates while returning only the score and guess count. */
export function estimateStrength(sample: string): Promise<StrengthResult> {
  return new Promise((resolve, reject) => {
    const instance = getWorker();
    const id = ++nextId;
    const timer = setTimeout(() => stopWorker(instance), timeoutMs);
    pending.set(id, (result) => {
      clearTimeout(timer);
      pending.delete(id);
      if (result) resolve(result);
      else reject(new Error('Estimate unavailable'));
    });
    try {
      instance.postMessage({ id, sample } satisfies StrengthRequest);
    } catch {
      stopWorker(instance);
    }
  });
}
