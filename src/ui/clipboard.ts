const TOAST_DURATION_MS = 2200;

let toastElement: HTMLElement | null = null;
let toastTimer: number | undefined;
const copyListeners = new Set<() => void>();

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for restricted clipboard contexts.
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

export function showToast(message: string): void {
  if (!toastElement) {
    toastElement = document.createElement('div');
    toastElement.id = 'copy-toast';
    toastElement.className = 'toast';
    toastElement.setAttribute('role', 'status');
    toastElement.setAttribute('aria-live', 'polite');
    toastElement.setAttribute('aria-atomic', 'true');
    document.body.appendChild(toastElement);
  }

  toastElement.textContent = message;
  toastElement.classList.add('is-visible');

  if (toastTimer !== undefined) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    toastElement?.classList.remove('is-visible');
    toastTimer = undefined;
  }, TOAST_DURATION_MS);
}

export function onEmailCopied(listener: () => void): () => void {
  copyListeners.add(listener);
  return () => {
    copyListeners.delete(listener);
  };
}

export async function copyEmailWithFeedback(email: string): Promise<boolean> {
  const ok = await copyTextToClipboard(email);
  if (ok) {
    showToast(`Copied ${email}`);
    for (const listener of copyListeners) {
      listener();
    }
  }
  return ok;
}

export function initCopyShortcut(email: string): () => void {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }
    if (event.key.toLowerCase() === 'c') {
      void copyEmailWithFeedback(email);
    }
  };

  window.addEventListener('keydown', onKeyDown);
  return () => {
    window.removeEventListener('keydown', onKeyDown);
  };
}
