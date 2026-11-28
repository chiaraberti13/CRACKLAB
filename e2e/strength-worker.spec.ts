import { expect, test } from '@playwright/test';
import { evaluateStrength } from '../src/strength/strength';
import type { StrengthRequest, StrengthResponse } from '../src/strength/workerClient';

test('the production worker preserves estimates for synthetic samples', async ({ page }) => {
  const samples = ['password123', 'campione sintetico 47', 'tavolo-brezza-quaranta-ruggine-9x'];
  const expected = await Promise.all(samples.map(evaluateStrength));
  await page.goto('/');
  const started = page.waitForEvent('worker', (worker) => worker.url().includes('/strength.worker-'));
  await page.getByRole('button', { name: 'Debole' }).click();
  const worker = await started;
  await expect(page.getByRole('rowheader', { name: 'Argon2id' })).toBeVisible();

  const actual = await page.evaluate(
    ({ url, samples }) =>
      new Promise<StrengthResponse[]>((resolve, reject) => {
        const worker = new Worker(url, { type: 'module' });
        const responses: StrengthResponse[] = [];
        worker.onerror = (error) => {
          worker.terminate();
          reject(new Error(error.message));
        };
        worker.onmessage = ({ data }: MessageEvent<StrengthResponse>) => {
          responses.push(data);
          if (responses.length === samples.length) {
            worker.terminate();
            resolve(responses);
          }
        };
        samples.forEach((sample, id) => worker.postMessage({ sample, id } satisfies StrengthRequest));
      }),
    { url: worker.url(), samples }
  );
  expect(actual.sort((a, b) => a.id - b.id).map(({ result }) => result)).toEqual(expected);
});

test.describe('worker startup recovery', () => {
  test.use({ serviceWorkers: 'block' });

  test('retries the same sample after a failed worker load', async ({ page, context }) => {
    await context.route('**/assets/strength.worker-*.js', (route) => route.abort(), { times: 1 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Debole' }).click();
    await expect(page.getByRole('status').getByText('Stima non disponibile.')).toBeVisible();
    const sample = page.locator('input[name="cracklab-sample"]');
    const value = await sample.inputValue();
    expect(value).not.toBe('');
    await page.getByRole('button', { name: 'Riprova la stima' }).click();
    await expect(page.getByRole('rowheader', { name: 'Argon2id' })).toBeVisible();
    await expect(sample).toHaveValue(value);
  });
});
