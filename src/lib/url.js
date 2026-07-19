// Same shape-check used for the landing page's website scan input.
const URL_PATTERN = new RegExp(
  '^(https?:\\/\\/)?' +
  '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' +
  '((\\d{1,3}\\.){3}\\d{1,3}))' +
  '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' +
  '(\\?[;&a-z\\d%_.~+=-]*)?' +
  '(\\#[-a-z\\d_]*)?$', 'i'
);

export function isValidUrlShape(value) {
  return URL_PATTERN.test((value || '').trim());
}

// Prepends https:// if the value is missing a protocol. Leaves empty strings
// alone so optional fields don't get force-filled with a bare "https://".
export function normalizeUrl(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return trimmed;
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}
