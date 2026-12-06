export function imageSource(path: string) {
  if (/^(https?:|data:|blob:|\/)/i.test(path)) return path;
  return `/images/${encodeURIComponent(path)}`;
}
