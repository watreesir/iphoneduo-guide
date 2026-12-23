/** The standalone files (src/experience-app) sit on the new site's stage. */
export function sceneBackground(current: string, standalone: string) {
  return typeof document !== 'undefined' &&
    document.getElementById('duo-experience')
    ? standalone
    : current;
}
