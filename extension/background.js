import { createAlias } from './lib/alias.js';
import { getBaseEmail, setCurrentAlias, addHistory, toHostname } from './lib/storage.js';

const MENU_ID = 'copy-gmail-alias';

// 拡張のインストール時・更新時に1回だけ実行される
chrome.runtime.onInstalled.addListener((details) => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: 'Gmailエイリアスを生成してコピー',
    contexts: ['all'], // どこで右クリックしても表示
  });

  // 初回インストール時は設定画面を自動で開く
  if (details.reason === 'install') {
    chrome.runtime.openOptionsPage();
  }
});

// 右クリックメニューが押されたとき
chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== MENU_ID) return;

  const baseEmail = await getBaseEmail();
  if (!baseEmail) {
    chrome.runtime.openOptionsPage();
    return;
  }

  const alias = createAlias(baseEmail);
  await copyToClipboard(alias);
  await setCurrentAlias(alias);
  await addHistory(alias, toHostname(info.pageUrl ?? ''));
  await showDoneBadge();
});

/** Offscreen document 経由でクリップボードにコピー */
async function copyToClipboard(text) {
  if (!(await chrome.offscreen.hasDocument())) {
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['CLIPBOARD'],
      justification: 'Gmailエイリアスをクリップボードにコピーするため',
    });
  }
  const result = await chrome.runtime.sendMessage({ target: 'offscreen', type: 'copy', text });
  await chrome.offscreen.closeDocument();
  // execCommand('copy') は失敗しても例外を出さないため、結果を確認する
  if (!result?.ok) throw new Error('クリップボードへのコピーに失敗しました');
}

/** アイコンに「✓」を2秒間表示して、コピー完了を知らせる */
async function showDoneBadge() {
  await chrome.action.setBadgeBackgroundColor({ color: '#1e8e3e' });
  await chrome.action.setBadgeText({ text: '✓' });
  setTimeout(() => chrome.action.setBadgeText({ text: '' }), 2000);
}
