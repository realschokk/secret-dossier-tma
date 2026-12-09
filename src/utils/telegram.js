/**
 * Обёртка над Telegram Mini App SDK (window.Telegram.WebApp)
 * Работает как внутри Telegram, так и при обычном открытии в браузере.
 */

function getTg() {
  if (typeof window === 'undefined') return null;
  return window.Telegram?.WebApp || null;
}

export function initTelegramApp() {
  const tg = getTg();
  if (!tg) {
    return {
      isTelegram: false,
      userFirstName: '',
      username: '',
      platform: 'browser',
    };
  }

  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.('#12100e');
    tg.setBackgroundColor?.('#12100e');
  } catch {
    // Игнорируем в неподдерживаемых клиентах
  }

  const user = tg.initDataUnsafe?.user;
  return {
    isTelegram: true,
    userFirstName: user?.first_name || '',
    username: user?.username || '',
    platform: tg.platform || 'telegram',
  };
}

export function setClosingConfirmation(enabled) {
  const tg = getTg();
  if (!tg) return;
  try {
    if (enabled) {
      tg.enableClosingConfirmation?.();
    } else {
      tg.disableClosingConfirmation?.();
    }
  } catch {
    // Игнорируем
  }
}

export function hapticImpact(style = 'light') {
  try {
    getTg()?.HapticFeedback?.impactOccurred(style);
  } catch {
    // Не поддерживается на десктопе/в браузере
  }
}

export function hapticNotification(type = 'success') {
  try {
    getTg()?.HapticFeedback?.notificationOccurred(type);
  } catch {
    // Не поддерживается
  }
}

export function hapticSelection() {
  try {
    getTg()?.HapticFeedback?.selectionChanged();
  } catch {
    // Не поддерживается
  }
}

export function buildTelegramDeepLink(username, message) {
  const clean = (username || '').replace(/^@+/, '').trim();
  if (!clean) return '';
  return `https://t.me/${clean}?text=${encodeURIComponent(message)}`;
}

export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback ниже
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
    return true;
  } catch {
    return false;
  }
}

export async function sendToTelegram(username, message) {
  const clean = (username || '').replace(/^@+/, '').trim();
  const isPlaceholder = !clean || clean === 'your_telegram_username';

  if (isPlaceholder) {
    const copied = await copyToClipboard(message);
    return {
      opened: false,
      needsUsername: true,
      copied,
    };
  }

  const url = buildTelegramDeepLink(clean, message);
  const tg = getTg();

  try {
    if (tg?.openTelegramLink) {
      tg.openTelegramLink(url);
      return { opened: true, needsUsername: false, copied: false };
    }
  } catch {
    // Пробуем стандартный window.open
  }

  window.open(url, '_blank', 'noopener,noreferrer');
  return { opened: true, needsUsername: false, copied: false };
}
