import { CONTACT } from '@/data/portfolio';

type Turnstile = {
  render(box: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
};
declare global {
  interface Window { turnstile?: Turnstile }
}

function load() {
  return new Promise<Turnstile>((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject());
    script.onerror = () => { script.remove(); reject(); };
    document.head.append(script);
  });
}

/** A one-time pass from Cloudflare that the contact script checks. Most people see nothing; a few get a box to tick, inside `box`. */
export async function humanPass(box: HTMLElement) {
  const turnstile = await load();
  let id: string, timer: number;
  return new Promise<string>((resolve, reject) => {
    timer = window.setTimeout(reject, 90_000);
    id = turnstile.render(box, {
      sitekey: CONTACT.turnstileKey, theme: 'dark', size: 'flexible', appearance: 'interaction-only',
      callback: resolve, 'error-callback': () => { reject(); return true; }, 'timeout-callback': reject,
    });
  }).finally(() => { clearTimeout(timer); if (id) turnstile.remove(id); });
}
