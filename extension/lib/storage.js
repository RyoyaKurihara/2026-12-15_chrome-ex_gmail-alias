const MAX_HISTORY = 100; // 履歴の最大件数

// ---- 登録Gmail ----
export async function getBaseEmail() {
  const { baseEmail = '' } = await chrome.storage.local.get('baseEmail');
  return baseEmail;
}

export async function setBaseEmail(email) {
  // Gmailを変えたら、表示中のエイリアスもリセットする
  await chrome.storage.local.set({ baseEmail: email, currentAlias: '' });
}

// ---- 表示中のエイリアス ----
export async function getCurrentAlias() {
  const { currentAlias = '' } = await chrome.storage.local.get('currentAlias');
  return currentAlias;
}

export async function setCurrentAlias(alias) {
  await chrome.storage.local.set({ currentAlias: alias });
}

// ---- 履歴 ----
export async function getHistory() {
  const { history = [] } = await chrome.storage.local.get('history');
  return history;
}

export async function addHistory(alias, site = '') {
  const history = await getHistory();
  // 同じエイリアスが既にあれば消してから先頭に追加（重複防止）
  const filtered = history.filter((h) => h.alias !== alias);
  filtered.unshift({ alias, site, createdAt: Date.now() });
  await chrome.storage.local.set({ history: filtered.slice(0, MAX_HISTORY) });
}

export async function clearHistory() {
  await chrome.storage.local.set({ history: [] });
}

// ---- 便利関数 ----
/** URLからドメイン名だけ取り出す（例: https://www.amazon.co.jp/xxx → www.amazon.co.jp） */
export function toHostname(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}
