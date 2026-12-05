import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { render, screen, fireEvent } from '@testing-library/react';
import { allLessonMedia, allTrackMedia, durationText, lessonMedia, mediaKey } from '../../src/courseMedia';
import { LessonVideo, LessonFigures, LessonPoster, TrackTrailer } from '../../src/components/CourseMedia';

const file = (key, f) => `public/learn/media/${key}/${f}`;

describe('course media manifest', () => {
  it('every referenced file exists and stays small (Cloudflare Pages caps a file at 25 MB; lesson videos target under 8 MB)', () => {
    const lessons = Object.entries(allLessonMedia());
    expect(lessons.length).toBeGreaterThanOrEqual(2);
    for (const [key, m] of lessons) {
      if (m.video) {
        for (const f of ['poster', 'card', 'webm', 'mp4', 'vtt']) expect(existsSync(file(key, m.video[f])), `${key}/${m.video[f]}`).toBe(true);
        expect(statSync(file(key, m.video.mp4)).size).toBeLessThan(8e6);
        expect(statSync(file(key, m.video.webm)).size).toBeLessThan(8e6);
        expect(statSync(file(key, m.video.poster)).size).toBeLessThan(150e3);
        expect(m.video.duration).toBeGreaterThanOrEqual(45);
        expect(m.video.duration).toBeLessThanOrEqual(125);
        expect(readFileSync(file(key, m.video.vtt), 'utf8').startsWith('WEBVTT')).toBe(true);
        expect(m.video.transcript.join(' ').split(/\s+/).length).toBeGreaterThan(80);
      }
      for (const f of m.figures ?? []) {
        expect(f.alt.length).toBeGreaterThan(40);
        expect(f.caption.length).toBeGreaterThan(20);
        expect(f.width > 0 && f.height > 0).toBe(true);
        for (const x of ['src', 'mp4', 'webm', 'poster']) if (f[x]) expect(existsSync(file(key, f[x])), `${key}/${f[x]}`).toBe(true);
        if (f.src?.endsWith('.svg')) expect(readFileSync(file(key, f.src), 'utf8')).toContain('prefers-reduced-motion');
        if (f.mp4) expect(statSync(file(key, f.mp4)).size).toBeLessThan(2e6);
      }
    }
    for (const [id, t] of Object.entries(allTrackMedia())) for (const f of ['poster', 'webm', 'mp4', 'vtt']) expect(existsSync(file(`_tracks/${id}`, t.trailer[f]))).toBe(true);
  });
  it('has no em dash, client name or personal detail in transcripts, alts and captions', () => {
    const text = JSON.stringify([allLessonMedia(), allTrackMedia()]);
    expect(text).not.toMatch(/—|Waleed|waleeds\.world|@gmail|Pakistan first/);
  });
  it('keys other tracks as <track>/<slug> and formats durations', () => {
    expect(mediaKey('nmap', 'cyber')).toBe('cyber/nmap');
    expect(mediaKey('skills', 'agents')).toBe('skills');
    expect(durationText(92)).toBe('1 min 32 s');
    expect(durationText(28)).toBe('28 s');
  });
});

describe('course media slots', () => {
  it('render nothing without a manifest entry', () => {
    const { container } = render(<><LessonVideo slug="nope" /><LessonFigures slug="nope" after={0} /><LessonPoster slug="nope" /><TrackTrailer track="nope" /></>);
    expect(container.innerHTML).toBe('');
  });
  it('lesson video: a poster image first (no video request), the transcript and a plain link to the file outside data-md-skip', () => {
    const slug = 'ai-coding-agents';
    const v = lessonMedia(slug).video;
    const { container } = render(<LessonVideo slug={slug} />);
    expect(container.querySelector('video')).toBeNull();
    const img = container.querySelector('[data-md-skip="true"] img');
    expect(img.getAttribute('width')).toBe('1280');
    expect(img.getAttribute('height')).toBe('720');
    expect(img.getAttribute('src')).toBe(`/learn/media/${slug}/${v.poster}`);
    const details = screen.getByTestId('course-transcript');
    expect(details.closest('[data-md-skip="true"]')).toBeNull();
    expect(details.textContent).toContain('Video transcript');
    expect(details.textContent).toContain(v.transcript[0]);
    expect(details.querySelector(`a[href="/learn/media/${slug}/${v.mp4}"]`)).not.toBeNull();
    // Tap: the player appears with captions and both sources; it never loads before that.
    fireEvent.click(screen.getByRole('button', { name: /Play video/ }));
    const video = container.querySelector('video');
    expect(video.getAttribute('poster')).toBe(`/learn/media/${slug}/${v.poster}`);
    expect([...video.querySelectorAll('source')].map((s) => s.getAttribute('type'))).toEqual(['video/webm', 'video/mp4']);
    expect(video.querySelector('track[kind="captions"]').getAttribute('src')).toBe(`/learn/media/${slug}/${v.vtt}`);
  });
  it('figures: sized, lazy, with alt and a caption; loops start as a still image', () => {
    const { container } = render(<><LessonFigures slug="ai-coding-agents" after={0} /><LessonFigures slug="ai-coding-agents" after="try" /></>);
    const figs = container.querySelectorAll('figure');
    expect(figs.length).toBeGreaterThanOrEqual(1);
    for (const f of figs) {
      const img = f.querySelector('img') ?? f.querySelector('video');
      expect(img.getAttribute('width')).toBeTruthy();
      expect((img.getAttribute('alt') ?? img.getAttribute('aria-label')).length).toBeGreaterThan(40);
      expect(f.querySelector('figcaption').textContent.length).toBeGreaterThan(20);
      expect(f.querySelector('video[autoplay]')).toBeNull();
    }
  });
  it('lesson poster is decorative and skipped in the markdown twin', () => {
    const { container } = render(<LessonPoster slug="ai-coding-agents" />);
    const el = container.firstChild;
    expect(el.getAttribute('data-md-skip')).toBe('true');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('img').getAttribute('loading')).toBe('lazy');
  });
});
