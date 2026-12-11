/**
 * @jest-environment jsdom
 */

import { createLoader, Spinner, ProgressBar, Dots } from '../src/index';

describe('Loader Kit', () => {
  let container: HTMLElement;

  // Move constants inside the describe block to avoid ESLint errors
  const MIN_HEIGHT = 4;
  const PROGRESS_DIVISOR = 9;
  const DOT_COUNT = 3;
  const DIVIDED_BY = 45;
  const EXPECTED_SIZE_FORTY = 40;
  const EXPECTED_SIZE_FIFTY = 50;

  beforeEach(() => {
    // Ensure document is properly defined
    container = document.createElement('div');
    container.id = 'test-container';
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  it('should create a spinner loader and append it to the container', () => {
    const loader = createLoader({
      type: 'spinner',
      size: 40,
      color: '#ff0000',
      container: container,
    });

    // Before starting, the container should not have the loader.
    expect(container.querySelector('.loader')).toBeNull();

    loader.start();
    const loaderEl = container.querySelector('.loader-spinner') as HTMLElement;
    expect(loaderEl).not.toBeNull();
    expect(loaderEl.style.width).toBe(`${EXPECTED_SIZE_FORTY}px`);
    expect(loaderEl.style.height).toBe(`${EXPECTED_SIZE_FORTY}px`);
  });

  it('should remove the loader from the container when stopped', () => {
    const loader = createLoader({
      type: 'spinner',
      container: container,
    });
    loader.start();
    expect(container.querySelector('.loader-spinner')).not.toBeNull();
    loader.stop();
    expect(container.querySelector('.loader-spinner')).toBeNull();
  });

  it('should update the loader with new options', () => {
    const loader = createLoader({
      type: 'spinner',
      size: 40,
      color: '#ff0000',
      container: container,
    });
    loader.start();

    const originalLoaderEl = container.querySelector(
      '.loader-spinner',
    ) as HTMLElement;
    expect(originalLoaderEl).not.toBeNull();

    // Update loader with a new size and color.
    loader.update({ size: 50, color: '#00ff00' });

    const updatedLoaderEl = container.querySelector(
      '.loader-spinner',
    ) as HTMLElement;
    expect(updatedLoaderEl).not.toBeNull();
    expect(updatedLoaderEl.style.width).toBe(`${EXPECTED_SIZE_FIFTY}px`);
    expect(updatedLoaderEl.style.height).toBe(`${EXPECTED_SIZE_FIFTY}px`);
    expect(updatedLoaderEl.style.getPropertyValue('--loader-color')).toBe('#00ff00');
  });

  it('should create a progress loader correctly', () => {
    const loader = createLoader({
      type: 'progress',
      size: 45,
      color: '#123456',
      container: container,
    });
    loader.start();
    const loaderEl = container.querySelector('.loader-progress') as HTMLElement;
    expect(loaderEl).not.toBeNull();
    const expectedHeight = `${Math.max(MIN_HEIGHT, DIVIDED_BY / PROGRESS_DIVISOR)}px`;
    expect(loaderEl.style.height).toBe(expectedHeight);
  });

  it('should create a dots loader with three child elements', () => {
    const loader = createLoader({
      type: 'dots',
      container: container,
    });
    loader.start();
    const loaderEl = container.querySelector('.loader-dots') as HTMLElement;
    expect(loaderEl).not.toBeNull();
    const dots = loaderEl.querySelectorAll('span');
    expect(dots.length).toBe(DOT_COUNT);
  });

  it('Spinner.show should insert a loader into DOM', () => {
    Spinner.show(document.body);
    const loaderEl = document.body.querySelector('.loader-spinner');
    expect(loaderEl).not.toBeNull();
  });

  it('Spinner.show twice leaves only one spinner; hide removes it', () => {
    Spinner.show(container);
    Spinner.show(container);
    expect(container.querySelectorAll('.loader-spinner').length).toBe(1);
    Spinner.hide();
    expect(container.querySelectorAll('.loader-spinner').length).toBe(0);
  });

  it('Dots.show / hide adds and removes the dots loader', () => {
    Dots.show(container);
    expect(container.querySelectorAll('.loader-dots').length).toBe(1);
    Dots.hide();
    expect(container.querySelectorAll('.loader-dots').length).toBe(0);
  });

  it('ProgressBar sets, clamps and completes', () => {
    jest.useFakeTimers();
    container.id = 'bar-host';
    ProgressBar.start('#bar-host');
    const fill = container.querySelector('.loader-progress-fill') as HTMLElement;
    expect(fill).not.toBeNull();

    ProgressBar.set(50);
    expect(fill.style.width).toBe('50%');
    ProgressBar.set(250);
    expect(fill.style.width).toBe('100%');
    ProgressBar.set(-20);
    expect(fill.style.width).toBe('0%');

    ProgressBar.complete();
    expect(fill.style.width).toBe('100%');
    jest.runAllTimers();
    expect(container.querySelector('.loader-progress')).toBeNull();
    jest.useRealTimers();
  });

  it('ProgressBar.complete does not remove a bar started afterwards', () => {
    jest.useFakeTimers();
    ProgressBar.start(container);
    ProgressBar.complete();
    ProgressBar.start(container); // new bar before the old one's timer fires
    jest.runAllTimers();
    expect(container.querySelectorAll('.loader-progress').length).toBe(1);
    jest.useRealTimers();
  });

  it('ProgressBar.start ignores a selector that matches nothing', () => {
    expect(() => ProgressBar.start('#does-not-exist')).not.toThrow();
  });

  it('keeps progress after update()', () => {
    const loader = createLoader({ type: 'progress', container });
    loader.start();
    loader.setProgress(40);
    loader.update({ color: '#abcdef' });
    const fill = container.querySelector('.loader-progress-fill') as HTMLElement;
    expect(fill.style.width).toBe('40%');
  });

  it('positions: centered and overlay wrap the loader', () => {
    createLoader({ type: 'spinner', container, position: 'centered' }).start();
    createLoader({ type: 'dots', container, position: 'overlay' }).start();
    expect(container.querySelector('.loader-spinner')).not.toBeNull();
    const overlay = container.querySelector('.loader-dots')
      ?.parentElement as HTMLElement;
    expect(overlay.style.position).toBe('fixed');
  });
});
