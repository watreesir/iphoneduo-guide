import Script from 'next/script';
import { canIndex } from '@/lib/guide/site';

export function GuideAnalytics() {
  if (!canIndex) return null;

  return (
    <>
      <Script id="plausible-init" strategy="beforeInteractive">
        {`window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)};window.plausible.init=window.plausible.init||function(i){window.plausible.o=i||{}};window.plausible.init({outboundLinks:false,fileDownloads:false,formSubmissions:false});`}
      </Script>
      <Script
        id="plausible-tracker"
        src="https://plausible.disney-sora.ai/js/pa-jbi_fV_e7e7VdWYcVRmNz.js"
        strategy="afterInteractive"
      />
    </>
  );
}
