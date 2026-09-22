import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, 'open-source/duo-web-simulator');
const target = resolve(root, 'public/open-source/duo-viewer');
execFileSync('npm', ['run', 'build'], { cwd: source, stdio: 'inherit' });
mkdirSync(target, { recursive: true });
// Remove only artifacts managed by this script, never arbitrary public files.
for (const file of readdirSync(target)) {
  if (
    file === 'assets' ||
    file === 'index.html' ||
    file === 'LICENSE' ||
    file === 'THIRD_PARTY_NOTICES.md'
  ) {
    rmSync(resolve(target, file), { recursive: true, force: true });
  }
}
cpSync(resolve(source, 'dist'), target, { recursive: true });
const indexPath = resolve(target, 'index.html');
const analytics = `<script>
if(location.hostname==='iphoneduo.io'){
  window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)};
  window.plausible.init=window.plausible.init||function(i){window.plausible.o=i||{}};
  window.plausible.init({outboundLinks:false,fileDownloads:false,formSubmissions:false});
  const script=document.createElement('script');script.defer=true;script.src='https://plausible.disney-sora.ai/js/pa-jbi_fV_e7e7VdWYcVRmNz.js';document.head.append(script);
  document.addEventListener('duo:interaction',function(event){
    const detail=event.detail||{};
    if(['pose','png_generated'].includes(detail.action)&&['unfold','landscape','portrait','closed','seated','standing','details'].includes(detail.pose))window.plausible('Open Source Interaction',{props:{action:detail.action,pose:detail.pose}});
  });
  document.addEventListener('click',function(event){
    const anchor=event.target.closest&&event.target.closest('a[href]');
    if(!anchor)return;
    if(anchor.hostname==='github.com')window.plausible('Open Source Click',{props:{destination:'github'}});
    else if(anchor.hostname==='iphoneduo.io')window.plausible('Open Source Click',{props:{destination:'guide'}});
  });
}
</script>`;
const html = readFileSync(indexPath, 'utf8')
  .replace(
    '<head>',
    '<head>\n    <meta name="robots" content="noindex,follow" />'
  )
  .replace(
    'or background analytics.',
    'or background analytics in the downloadable app. This hosted copy uses cookie-free visit and control-use statistics; see the <a href="/privacy">site privacy policy</a>.'
  )
  .replace('</body>', analytics + '\n</body>');
writeFileSync(indexPath, html);
for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) {
  cpSync(resolve(source, file), resolve(target, file));
}
console.log(
  'Synced standalone build to public/open-source/duo-viewer. Hosted demo is noindex; /experience remains the indexed landing page.'
);
