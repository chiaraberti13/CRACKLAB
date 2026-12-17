// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { IamLab } from './IamLab';

afterEach(cleanup);
describe('IAM lab interface', () => {
  it('distinguishes granted access from least privilege and resets feedback', () => {
    render(<IamLab language="en" />);
    const check = screen.getByRole('button', { name: 'Check prediction' }) as HTMLButtonElement;
    expect(check.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('Assigned role'), { target: { value: 'administrator' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Yes' }));
    fireEvent.click(check);
    expect(screen.getByRole('status').textContent).toContain('Minimum available role: Analyst');
    expect(screen.getByRole('status').textContent).toContain('authorization and least privilege are not equivalent');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.queryByRole('status')).toBeNull();
    expect(check.disabled).toBe(true);
  });
});
