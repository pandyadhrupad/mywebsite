const EMAIL_ADDRESS = 'dhrupadpandya1577@gmail.com';
const TOAST_DURATION_MS = 2200;

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to textarea selection when clipboard API is blocked.
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  textarea.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
  }

  return copied;
}

export function initInteractions(): () => void {
  const emailLink = document.getElementById('email-link');
  const copyButton = document.getElementById('copy-email-btn');
  const toast = document.getElementById('copy-toast');

  let toastTimer: number | undefined;

  const showToast = () => {
    if (!toast) return;
    toast.classList.add('is-visible');
    if (toastTimer !== undefined) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
      toastTimer = undefined;
    }, TOAST_DURATION_MS);
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(EMAIL_ADDRESS);
    if (ok) {
      showToast();
    }
  };

  const onEmailClick = () => {
    void handleCopy();
  };

  const onCopyButtonClick = (event: MouseEvent) => {
    event.preventDefault();
    void handleCopy();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable)
    ) {
      return;
    }
    if (event.key.toLowerCase() === 'c') {
      void handleCopy();
    }
  };

  emailLink?.addEventListener('click', onEmailClick);
  copyButton?.addEventListener('click', onCopyButtonClick);
  window.addEventListener('keydown', onKeyDown);

  return () => {
    emailLink?.removeEventListener('click', onEmailClick);
    copyButton?.removeEventListener('click', onCopyButtonClick);
    window.removeEventListener('keydown', onKeyDown);
    if (toastTimer !== undefined) {
      window.clearTimeout(toastTimer);
    }
  };
}
