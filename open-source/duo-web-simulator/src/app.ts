import './styles.css';
import { clampFold, poses } from './poses';
import { PhoneScene } from './scene';

const element = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const stage = element<HTMLDivElement>('stage');
const canvas = element<HTMLCanvasElement>('canvas');
const fold = element<HTMLInputElement>('fold');
const capture = element<HTMLButtonElement>('capture');
const reset = element<HTMLButtonElement>('reset');
const notice = element<HTMLParagraphElement>('notice');
let scene: PhoneScene | undefined;
let selected = 0;
let captureUrl: string | undefined;

const buttons = poses.map((pose, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.pose = pose.id;
  button.dataset.testid = `pose-${pose.id}`;
  button.className = 'pose';
  button.innerHTML = `<span class="pose-icon pose-icon-${pose.id}" aria-hidden="true"><i></i><i></i></span><span class="pose-label"><small>0${index + 1}</small> ${pose.label}</span>`;
  button.setAttribute('aria-pressed', String(index === 0));
  button.addEventListener('click', () => selectPose(index));
  element('poses').append(button);
  return button;
});

function selectPose(index: number, immediate = false) {
  selected = index;
  const pose = poses[index];
  buttons.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
  });
  stage.dataset.pose = pose.id;
  element('pose-number').textContent = `0${index + 1} / 07`;
  element('pose-title').textContent = pose.title;
  element('pose-description').textContent = pose.description;
  fold.value = String(pose.fold);
  element('fold-value').textContent = `${pose.fold}°`;
  scene?.setPose(pose, immediate);
  notice.textContent = '';
  if (!immediate && scene) {
    document.dispatchEvent(
      new CustomEvent('duo:interaction', {
        detail: { action: 'pose', pose: pose.id },
      })
    );
  }
}

function fallback() {
  stage.dataset.ready = 'false';
  element('loading').hidden = true;
  element('fallback').hidden = false;
  canvas.hidden = true;
  element('drag-hint').hidden = true;
  fold.disabled = true;
  capture.disabled = true;
  reset.disabled = true;
  document
    .querySelectorAll<HTMLButtonElement>('[data-finish]')
    .forEach((button) => {
      button.disabled = true;
    });
  scene?.dispose();
  scene = undefined;
}

try {
  scene = new PhoneScene(canvas, () => {
    element('drag-hint').classList.add('interacted');
  });
  selectPose(0, true);
  stage.dataset.ready = 'true';
  element('loading').hidden = true;
} catch {
  fallback();
}

canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  fallback();
});
fold.addEventListener('input', () => {
  const value = clampFold(Number(fold.value));
  element('fold-value').textContent = `${value}°`;
  scene?.setFold(value);
});
reset.addEventListener('click', () => selectPose(selected));
document
  .querySelectorAll<HTMLButtonElement>('[data-finish]')
  .forEach((button) => {
    button.addEventListener('click', () => {
      scene?.setFinish(button.dataset.finish!);
      document.querySelectorAll('[data-finish]').forEach((swatch) => {
        swatch.setAttribute('aria-pressed', String(swatch === button));
      });
    });
  });
capture.addEventListener('click', async () => {
  if (!scene) return;
  capture.disabled = true;
  try {
    const blob = await scene.capture();
    if (captureUrl) URL.revokeObjectURL(captureUrl);
    captureUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = captureUrl;
    anchor.download = `duo-${poses[selected].id}.png`;
    anchor.click();
    document.dispatchEvent(
      new CustomEvent('duo:interaction', {
        detail: { action: 'png_generated', pose: poses[selected].id },
      })
    );
    notice.textContent =
      'PNG saved. The image contains only the 3D model, with a transparent background.';
  } catch {
    notice.textContent =
      'The image could not be saved. Try again in a browser with image download support.';
  } finally {
    capture.disabled = !scene;
  }
});
// Keyboard users can select each native pose button and adjust the native range.
element('poses').addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const index =
    (selected + (event.key === 'ArrowRight' ? 1 : -1) + poses.length) %
    poses.length;
  selectPose(index);
  buttons[index].focus();
});
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) scene?.dispose();
  if (captureUrl) URL.revokeObjectURL(captureUrl);
});
