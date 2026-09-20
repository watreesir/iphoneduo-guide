import 'server-only';
import es from './es.json';
import ru from './ru.json';
import ko from './ko.json';
import ja from './ja.json';
import { createText, type Dictionary } from './text';
const dictionaries: Record<string, Dictionary> = { es, ru, ko, ja };
export function getDictionary(locale: string): Dictionary {
  return dictionaries[locale] ?? {};
}
export function getText(locale: string) {
  return createText(getDictionary(locale));
}
