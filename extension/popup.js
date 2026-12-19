import { createAlias } from './lib/alias.js';
import {
  getBaseEmail, getCurrentAlias, setCurrentAlias,
  getHistory, addHistory, toHostname,
} from './lib/storage.js';

const $ = (selector) => document.querySelector(selector);

/** 今開いているタブのドメインを取得（activeTab 権限のおかげで取得できる） */
async function getActiveSite() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return toHostname(tab?.url ?? '');
}

/** クリップボードにコピーして、ボタンの文字を一瞬変える */
async function copyText(text, button) {
  await navigator.clipboard.writeText(text);
  const original = button.textContent;
  button.textContent = 'コピーしました！';
  setTimeout(() => (button.textContent = original), 1200);
}

/** 履歴一覧を描画 */
async function renderHistory() {
  const history = await getHistory();
  const list = $('#history');
  list.replaceChildren(); // 中身を空にする
  $('#empty').hidden = history.length > 0;

  for (const item of history) {
    const li = document.createElement('li');
    const info = document.createElement('div');
    info.className = 'info';

    const addr = document.createElement('div');
    addr.className = 'addr';
    addr.textContent = item.alias; // ← innerHTML ではなく textContent を使う（XSS対策）

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `${new Date(item.createdAt).toLocaleString('ja-JP')}  ${item.site}`;

    const btn = document.createElement('button');
    btn.textContent = 'コピー';
    btn.addEventListener('click', () => copyText(item.alias, btn));

    info.append(addr, meta);
    li.append(info, btn);
    list.append(li);
  }
}

/** 初期表示 */
async function init() {
  const baseEmail = await getBaseEmail();

  if (!baseEmail) {
    $('#setup').hidden = false;
    return;
  }
  $('#main').hidden = false;

  // 表示中のエイリアスが無ければ新しく作る
  let alias = await getCurrentAlias();
  if (!alias) {
    alias = createAlias(baseEmail);
    await setCurrentAlias(alias);
  }
  $('#alias').textContent = alias;

  // コピーボタン：コピーして履歴に追加
  $('#copy').addEventListener('click', async (e) => {
    const current = $('#alias').textContent;
    await copyText(current, e.currentTarget);
    await addHistory(current, await getActiveSite());
    await renderHistory();
  });

  // 再生成ボタン：新しいエイリアスに差し替え（履歴にはコピーしたときだけ残す）
  $('#regenerate').addEventListener('click', async () => {
    const next = createAlias(baseEmail);
    await setCurrentAlias(next);
    $('#alias').textContent = next;
  });

  await renderHistory();
}

// 設定画面を開くリンク
for (const id of ['#open-options', '#open-options-setup']) {
  $(id).addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });
}

init();
