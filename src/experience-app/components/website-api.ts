/** The website reader can live on another host than the page itself. */
export function websiteApi(path: string) {
  const root = document.getElementById('duo-experience');
  return `${root?.dataset.api ?? ''}${path}`;
}
