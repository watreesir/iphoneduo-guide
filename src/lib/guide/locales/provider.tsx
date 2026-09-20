'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createText, type Dictionary } from './text';
const TextContext = createContext(createText({}));
export function LanguageProvider({
  messages,
  children,
}: {
  messages: Dictionary;
  children: ReactNode;
}) {
  const t = useMemo(() => createText(messages), [messages]);
  return <TextContext.Provider value={t}>{children}</TextContext.Provider>;
}
export function useText() {
  return useContext(TextContext);
}
