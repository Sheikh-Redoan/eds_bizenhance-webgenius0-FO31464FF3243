export const chamberPath = '/community/study-chambers';

export function chamberError(error, fallback) {
  const details = Object.values(error?.data?.errors ?? {}).flat().join(' ');
  return details || error?.data?.message || fallback;
}

export function isClassLink(value) {
  return URL.canParse(value) && ['https:', 'http:'].includes(new URL(value).protocol);
}
