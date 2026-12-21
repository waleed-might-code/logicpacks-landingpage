import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ASK_GPUS, GRANT_GPUS, askedGpu } from '../../src/gpu.js';
import { GRANT_GPUS as EDGE } from '../../functions/_gpuPrices.js';
import Gpu from '../../src/pages/Gpu';

const open = (search) => { window.history.pushState({}, '', `/gpu${search}#apply`); render(<MemoryRouter><Gpu /></MemoryRouter>); return document.querySelector('select[name="gpu"]'); };
afterEach(() => { cleanup(); vi.unstubAllGlobals(); window.history.pushState({}, '', '/'); });

describe('the form with a card in the link', () => {
  it('two lists, no card on both, the same list at the edge', () => {
    expect(EDGE).toEqual(GRANT_GPUS);
    expect(ASK_GPUS.filter((g) => GRANT_GPUS.includes(g))).toEqual([]);
  });
  it('only names from the lists', () => {
    expect(askedGpu('?gpu=RTX%205090')).toBe('RTX 5090');
    expect(askedGpu('?gpu=RTX+A4000')).toBe('RTX A4000');
    for (const s of ['', '?gpu=', '?gpu=rtx 5090', '?gpu=GTX 1080', '?gpu=<b>x</b>', '?gpu=toString']) expect(askedGpu(s)).toBe('any');
  });
  it('chooses the card and sends it', async () => {
    const sel = open('?gpu=RTX%205090');
    await waitFor(() => expect(sel.value).toBe('RTX 5090'));
    expect(screen.getByTestId('gpu-ask').textContent).toContain('RTX 5090 per account');
    const calls = [];
    vi.stubGlobal('fetch', (u, o) => { if (o?.method === 'POST') calls.push([String(u), JSON.parse(o.body)]); return Promise.resolve(new Response(JSON.stringify({ id: 'gg_test', models: [] }), { status: 200 })); });
    fireEvent.change(document.querySelector('[name="idea"]'), { target: { value: 'A speech model for crop advice in Urdu, on open data.' } });
    fireEvent.change(document.querySelector('[name="github"]'), { target: { value: 'https://github.com/example/project' } });
    fireEvent.change(document.querySelector('[name="email"]'), { target: { value: 'qa@example.com' } });
    fireEvent.change(document.querySelector('[name="linkedin"]'), { target: { value: 'https://www.linkedin.com/in/example' } });
    fireEvent.submit(screen.getByTestId('grant-form'));
    await screen.findByTestId('grant-done');
    const sent = calls.filter(([u]) => u.endsWith('/grants'));
    expect(sent.length).toBe(1);
    expect(sent[0][1].gpu).toBe('RTX 5090');
    expect(sent[0][1].email).toBe('qa@example.com');
    expect(sent[0][1].idea).toMatch(/on open data\.\nLinkedIn: https:\/\/www\.linkedin\.com\/in\/example$/);
  });
  it('an unknown name stays Any, and a normal card shows no extra line', () => {
    const sel = open('?gpu=GTX%201080');
    expect(sel.value).toBe('any');
    fireEvent.change(sel, { target: { value: 'RTX 4090' } });
    expect(sel.value).toBe('RTX 4090');
    expect(screen.queryByTestId('gpu-ask')).toBeNull();
  });
});
