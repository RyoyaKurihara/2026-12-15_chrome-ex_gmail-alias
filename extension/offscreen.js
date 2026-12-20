// background.js からのメッセージを受け取ってコピーする
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target !== 'offscreen' || message.type !== 'copy') return;

  const textarea = document.querySelector('#text');
  textarea.value = message.text;
  textarea.select();
  // Offscreen ではフォーカスが無いため navigator.clipboard が使えず、
  // 古い方式の execCommand('copy') を使うのが Chrome 公式の推奨方法
  const ok = document.execCommand('copy');
  sendResponse({ ok });
});
