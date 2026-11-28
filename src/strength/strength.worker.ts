import { evaluateStrength } from './strength';
import type { StrengthRequest, StrengthResponse } from './workerClient';

self.addEventListener('message', (event: MessageEvent<StrengthRequest>) => {
  const { id, sample } = event.data;
  void evaluateStrength(sample).then(
    (result) => self.postMessage({ id, result } satisfies StrengthResponse),
    () => self.postMessage({ id } satisfies StrengthResponse)
  );
});
