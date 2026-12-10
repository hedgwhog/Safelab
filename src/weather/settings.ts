const weatherKey = 'safelab-weather';

// weather on by default
export function isWeatherOn(): boolean {
  const saved = localStorage.getItem(weatherKey);
  if (saved === 'on') return true;
  if (saved === 'off') return false;
  return !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function saveWeatherOn(on: boolean) {
  localStorage.setItem(weatherKey, on ? 'on' : 'off');
}
