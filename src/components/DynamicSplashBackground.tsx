import { useEffect, useRef, useState } from 'react';

interface DynamicSplashBackgroundProps {
  championId: string;
}

interface SplashLayer {
  championId: string;
  url: string;
}

const FALLBACK_SPLASH: SplashLayer = {
  championId: 'fallback',
  url: '/splash-fallback.svg',
};
const CROSSFADE_MS = 600;

export function DynamicSplashBackground({ championId }: DynamicSplashBackgroundProps) {
  const [current, setCurrent] = useState(FALLBACK_SPLASH);
  const [previous, setPrevious] = useState<SplashLayer | null>(null);
  const [crossfading, setCrossfading] = useState(false);
  const currentRef = useRef(current);
  const timerRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (currentRef.current.championId === championId) return;

    let cancelled = false;
    const nextUrl = `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championId}_0.jpg`;
    const image = new Image();

    const showSplash = (url: string) => {
      if (cancelled) return;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);

      const next = { championId, url };
      setPrevious(currentRef.current);
      currentRef.current = next;
      setCurrent(next);
      setCrossfading(true);

      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = window.requestAnimationFrame(() => setCrossfading(false));
      });
      timerRef.current = window.setTimeout(() => {
        setPrevious(null);
        timerRef.current = null;
      }, CROSSFADE_MS + 50);
    };

    image.onload = () => showSplash(nextUrl);
    image.onerror = () => showSplash(FALLBACK_SPLASH.url);
    image.src = nextUrl;

    return () => {
      cancelled = true;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    };
  }, [championId]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  return (
    <div className="lol-backdrop" aria-hidden="true">
      {previous && (
        <div
          className="lol-backdrop-splash"
          style={{
            backgroundImage: `url("${previous.url}")`,
            opacity: crossfading ? 1 : 0,
          }}
        />
      )}
      <div
        className="lol-backdrop-splash"
        style={{
          backgroundImage: `url("${current.url}")`,
          opacity: crossfading ? 0 : 1,
        }}
      />
      <div className="lol-backdrop-hexgrid" />
      <div className="lol-backdrop-grain" />
      <div className="lol-backdrop-orb lol-orb-1" />
      <div className="lol-backdrop-orb lol-orb-2" />
      <div className="lol-backdrop-scrim" />
    </div>
  );
}
