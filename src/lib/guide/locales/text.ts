export type Dictionary = Record<string, string>;
export function createText(messages: Dictionary) {
  return (key: string, values: readonly (string | number)[] = []) => {
    const message = messages[key] ?? key;
    return message.replace(/\{(\d+)\}/g, (match, index) =>
      values[Number(index)] === undefined
        ? match
        : String(values[Number(index)])
    );
  };
}
export type Text = ReturnType<typeof createText>;
export function localizeData<T>(t: Text, value: T): T {
  if (typeof value === 'string') return t(value) as T;
  if (Array.isArray(value))
    return value.map((item) => localizeData(t, item)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        ['id', 'slug', 'url', 'href', 'src', 'key', 'value'].includes(key)
          ? item
          : localizeData(t, item),
      ])
    ) as T;
  }
  return value;
}
