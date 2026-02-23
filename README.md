# X Easy Block

X (Twitter) でユーザーをワンクリックでブロックできる Bookmarklet。

通常3ステップ（「…」→「ブロック」→確認）かかるブロック操作を、1クリックで完了します。

## インストール

1. `install.html` をブラウザで開く
2. 「🚫 X Easy Block」ボタンをブックマークバーへドラッグ

## 使い方

1. x.com でブックマークをクリック
2. 各ツイートのアクションバーに **「ブロック」** ボタンが出現
3. クリックするだけでブロック完了（確認ダイアログも自動処理）
4. 完了後は「✓ ブロック済」と表示

ページをリロードするとボタンは消えます。再度ブックマークをクリックしてください。

## ファイル構成

```
x-easy-block/
├── install.html        # ブラウザで開いてインストール
└── src/
    └── bookmarklet.js  # ソース（可読版）
```

## ソースの修正方法

X の DOM 変更でセレクターが合わなくなった場合は `src/bookmarklet.js` を編集し、
`install.html` を再生成してください。

```sh
node -e "
const fs = require('fs');
const src = fs.readFileSync('src/bookmarklet.js', 'utf8');
const minified = src.replace(/\/\/.*$/gm, '').replace(/\s+/g, ' ').trim();
const uri = 'javascript:' + encodeURIComponent(minified);
let html = fs.readFileSync('install.html', 'utf8');
html = html.replace(/href=\"javascript:[^\"]+\"/, 'href=\"' + uri + '\"');
fs.writeFileSync('install.html', html);
console.log('Done:', uri.length, 'chars');
"
```

----

このブックマークレットは Claude Code Sonnet 4.6 を活用して作成されました。
