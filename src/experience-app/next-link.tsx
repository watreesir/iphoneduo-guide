import type { AnchorHTMLAttributes } from 'react';

/** Stands in for next/link where the page is not served by Next.js. */
export default function Link({
  prefetch: _prefetch,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) {
  return <a {...props} />;
}
