(function () {
  'use strict';

  // ---- スタイル注入（二重実行防止）----
  if (!document.getElementById('easy-block-style')) {
    const style = document.createElement('style');
    style.id = 'easy-block-style';
    style.textContent = `
      .eb-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        margin-left: 12px;
        padding: 4px 10px;
        border: 1px solid rgba(220, 50, 50, 0.5);
        border-radius: 9999px;
        background: transparent;
        color: rgb(180, 40, 40);
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s;
        vertical-align: middle;
      }
      .eb-btn:hover:not(:disabled) {
        background: rgba(220, 50, 50, 0.12);
      }
      .eb-btn:disabled {
        opacity: 0.5;
        cursor: default;
      }
      .eb-btn.eb-done {
        border-color: rgba(0, 160, 0, 0.5);
        color: rgb(0, 130, 0);
      }
    `;
    document.head.appendChild(style);
  }

  // ---- ユーティリティ：セレクターが現れるまで待つ ----
  function waitFor(selector, timeout = 3000) {
    return new Promise((resolve, reject) => {
      const el = document.querySelector(selector);
      if (el) return resolve(el);
      const obs = new MutationObserver(() => {
        const found = document.querySelector(selector);
        if (found) { obs.disconnect(); resolve(found); }
      });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => { obs.disconnect(); reject(new Error(`timeout: ${selector}`)); }, timeout);
    });
  }

  // ---- ブロック処理 ----
  async function blockUser(article, btn) {
    btn.disabled = true;
    btn.textContent = '…';

    try {
      // 1. 「…」（caret）ボタンをクリック
      const caret = article.querySelector('[data-testid="caret"]');
      if (!caret) throw new Error('"…" ボタンが見つかりません');
      caret.click();

      // 2. メニューが展開するまで少し待つ
      await new Promise(r => setTimeout(r, 400));

      // 3. ブロックメニュー項目を探す（data-testid 優先、テキストでフォールバック）
      let blockItem = document.querySelector('[data-testid="block"]');
      if (!blockItem) {
        blockItem = [...document.querySelectorAll('[role="menuitem"]')]
          .find(el => /ブロック|^Block/i.test(el.textContent.trim()));
      }
      if (!blockItem) throw new Error('ブロックメニューが見つかりません');
      blockItem.click();

      // 4. 確認ダイアログの「ブロック」ボタンを待って自動クリック
      const confirmBtn = await waitFor('[data-testid="confirmationSheetConfirm"]');
      confirmBtn.click();

      // 5. 完了表示
      btn.textContent = '✓ ブロック済';
      btn.classList.add('eb-done');
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'ブロック';
      console.error('[Easy Block]', err);

      // 開いてしまったメニューを閉じる（Escapeを送る）
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    }
  }

  // ---- ツイートにボタンを追加 ----
  function addButton(article) {
    if (article.querySelector('.eb-btn')) return;

    // ツイート下部のアクションバー（reply/retweet/like が入る group）
    const actionBar = article.querySelector('[role="group"]');
    if (!actionBar) return;

    const btn = document.createElement('button');
    btn.className = 'eb-btn';
    btn.textContent = 'ブロック';
    btn.title = 'このユーザーをブロック';
    btn.addEventListener('click', e => {
      e.stopPropagation();
      e.preventDefault();
      blockUser(article, btn);
    });

    actionBar.appendChild(btn);
  }

  // ---- 現在表示中のツイートに追加 ----
  document.querySelectorAll('article[data-testid="tweet"]').forEach(addButton);

  // ---- スクロールで増えるツイートにも追加（二重登録防止）----
  if (!window._easyBlockObserver) {
    window._easyBlockObserver = new MutationObserver(() => {
      document.querySelectorAll('article[data-testid="tweet"]').forEach(addButton);
    });
    window._easyBlockObserver.observe(document.body, { childList: true, subtree: true });
  }

  const n = document.querySelectorAll('.eb-btn').length;
  console.log(`[Easy Block] ${n} 件のツイートにブロックボタンを追加しました`);
})();
