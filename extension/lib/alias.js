// エイリアスに使う文字（小文字英数字）
const CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';

/**
 * ランダムな文字列を作る
 * Math.random() より安全な crypto.getRandomValues() を使う
 */
export function randomTag(length = 6) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => CHARS[b % CHARS.length]).join('');
}

/**
 * Gmailアドレスとして正しいかチェックする
 * 例: taro.yamada@gmail.com → true
 */
export function isValidGmail(email) {
  return /^[a-z0-9.]+@(gmail\.com|googlemail\.com)$/i.test(email);
}

/**
 * エイリアスを作る
 * 例: taro@gmail.com → taro+k3x9qa@gmail.com
 */
export function createAlias(baseEmail) {
  const [local, domain] = baseEmail.split('@');
  return `${local}+${randomTag()}@${domain}`;
}
