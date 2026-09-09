import type { Metadata } from 'next';
import { siteUrl } from '@/lib/guide/site';
export const metadata: Metadata = { metadataBase: new URL(siteUrl) };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
