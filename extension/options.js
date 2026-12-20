import { isValidGmail } from './lib/alias.js';
import { getBaseEmail, setBaseEmail, getHistory, clearHistory } from './lib/storage.js';

const emailInput = document.querySelector('#email');
const message = document.querySelector('#message');
const count = document.querySelector('#count');

function showMessage(text, type) {
  message.textContent = text;
  message.className = type;
}

async function refreshCount() {
  count.textContent = (await getHistory()).length;
}

// 画面を開いたときに、保存済みの値を表示
emailInput.value = await getBaseEmail();
await refreshCount();

// 保存ボタン
document.querySelector('#save').addEventListener('click', async () => {
  const email = emailInput.value.trim().toLowerCase();
  if (!isValidGmail(email)) {
    showMessage('Gmailアドレス（@gmail.com）を入力してください。「+」は含めないでください。', 'error');
    return;
  }
  await setBaseEmail(email);
  showMessage('保存しました！', 'ok');
});

// 履歴削除ボタン
document.querySelector('#clear').addEventListener('click', async () => {
  if (!confirm('履歴をすべて削除しますか？')) return;
  await clearHistory();
  await refreshCount();
  showMessage('履歴を削除しました。', 'ok');
});
