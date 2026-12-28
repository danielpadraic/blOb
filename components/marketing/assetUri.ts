export function assetUri(mod: unknown): string {
  if (typeof mod === 'string') {
    return mod;
  }
  if (mod && typeof mod === 'object') {
    const record = mod as { uri?: unknown; default?: unknown };
    if (typeof record.uri === 'string') {
      return record.uri;
    }
    if (record.default != null) {
      return assetUri(record.default);
    }
  }
  return '';
}
