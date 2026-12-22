export function normalizeServiceName(name: string): string {
  return (name || '').trim().toLowerCase();
}

export function getInitialChar(name: string, fallback = 'П'): string {
  return (name || fallback).trim().slice(0, 1).toUpperCase() || fallback;
}

export function getShortCode(name: string, fallback = '★'): string {
  const clean = (name || '').trim();
  return clean ? clean.slice(0, 2).toUpperCase() : fallback;
}
