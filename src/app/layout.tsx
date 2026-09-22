import type { Metadata } from 'next';
import { siteUrl } from '@/lib/guide/site';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: {
    other: {
      'naver-site-verification': '0ea0e13eb095bb6aa293f2152b85a002e7a74319',
    },
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
