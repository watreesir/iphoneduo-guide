import { type ComponentType, type JSX, lazy, Suspense } from 'react';

/** Stands in for next/dynamic where the page is not served by Next.js. */
export default function dynamic<P extends object>(
  load: () => Promise<ComponentType<P>>
) {
  const Loaded = lazy(async () => ({ default: await load() }));
  return function Dynamic(props: P) {
    return (
      <Suspense fallback={null}>
        <Loaded {...(props as P & JSX.IntrinsicAttributes)} />
      </Suspense>
    );
  };
}
