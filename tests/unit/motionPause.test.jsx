// Accessibility (WCAG 2.2.2, 23 Dec 2026): videos that start by themselves can be paused, the button says what it will do,
// and it stays right when something else starts the video (Play with sound) or the OS asks for less motion.
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MediaSlot from '../../src/components/MediaSlot';
import ConverterLoop from '../../src/components/ConverterLoop';

// a video element whose play/pause fire the media events the components listen to
const fakePlayback = (el) => {
  let paused = false;
  Object.defineProperty(el, 'paused', { get: () => paused, configurable: true });
  el.pause = vi.fn(() => { paused = true; fireEvent.pause(el); });
  el.play = vi.fn(() => { paused = false; fireEvent.play(el); return Promise.resolve(); });
};
const motion = (reduce) => { window.matchMedia = () => ({ matches: reduce, addEventListener() {}, removeEventListener() {} }); };

describe('autoplaying video can be paused', () => {
  it('MediaSlot: Pause pauses, Play plays again', () => {
    motion(false);
    const { container } = render(<MediaSlot video="/x.mp4" poster="/x.jpg" label="Demo" />);
    const v = container.querySelector('video');
    fakePlayback(v);
    fireEvent.canPlay(v);
    fireEvent.click(screen.getByRole('button', { name: 'Pause the video' }));
    expect(v.pause).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Play the video' }));
    expect(v.play).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Pause the video' })).toBeTruthy();
  });
  it('MediaSlot: after Pause, Play with sound starts the film and the button says Pause again', () => {
    motion(false);
    const { container } = render(<MediaSlot video="/x.mp4" poster="/x.jpg" label="Film" soundToggle />);
    const v = container.querySelector('video');
    fakePlayback(v);
    fireEvent.canPlay(v);
    fireEvent.click(screen.getByRole('button', { name: 'Pause the video' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play with sound' }));
    expect(v.play).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Pause the video' })).toBeTruthy();
  });
  it('MediaSlot: with reduced motion the film does not keep playing', () => {
    motion(true);
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    render(<MediaSlot video="/x.mp4" poster="/x.jpg" label="Film" />);
    expect(pause).toHaveBeenCalled();
    pause.mockRestore();
  });
  it('the Learn converter loop has a Pause button', () => {
    motion(false);
    const { container } = render(<ConverterLoop />);
    const v = container.querySelector('video');
    fakePlayback(v);
    fireEvent.click(screen.getByRole('button', { name: 'Pause the video' }));
    expect(v.pause).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Play the video' })).toBeTruthy();
  });
});
