// ============================================================
// SAMPLE STORE — メインスクリプト
// GA4 / GTM 連携のための dataLayer 実装込み
// ============================================================

// ============================================================
// 商品データ
// ============================================================
const PRODUCTS = [
  { id: 1,  name: 'オックスフォードシャツ',   category: 'トップス',  price: 8800,  color: '#e8e0d8', image: 'https://placehold.co/400x533/e8e0d8/666?text=SHIRT',   sizes: ['S','M','L','XL'],     description: '定番のオックスフォード生地を使用したシャツ。カジュアルにもビジネスにも合わせやすい一枚。' },
  { id: 2,  name: 'ストレートデニム',          category: 'ボトムス',  price: 12800, color: '#c5d0dd', image: 'https://placehold.co/400x533/c5d0dd/666?text=DENIM',   sizes: ['28','30','32','34'],   description: 'クラシックなストレートシルエット。ヴィンテージウォッシュ加工で自然なムラ感を表現。' },
  { id: 3,  name: 'ウールコート',              category: 'アウター',  price: 45000, color: '#d4cfc8', image: 'https://placehold.co/400x533/d4cfc8/666?text=COAT',    sizes: ['S','M','L'],          description: 'イタリア産ウールを使用したチェスターコート。シーズンを問わず使える上品な一着。' },
  { id: 4,  name: 'クルーネックニット',        category: 'トップス',  price: 9800,  color: '#e0d4c8', image: 'https://placehold.co/400x533/e0d4c8/666?text=KNIT',    sizes: ['S','M','L','XL'],     description: 'メリノウール100%のクルーネックニット。柔らかな肌触りと上品な艶感が特徴。' },
  { id: 5,  name: 'チノパンツ',               category: 'ボトムス',  price: 8800,  color: '#d8d0b8', image: 'https://placehold.co/400x533/d8d0b8/666?text=CHINO',   sizes: ['28','30','32','34'],   description: 'テーパードシルエットのチノパンツ。程よいゆとりで快適な履き心地。' },
  { id: 6,  name: 'リネンシャツ',             category: 'トップス',  price: 7800,  color: '#dde8e0', image: 'https://placehold.co/400x533/dde8e0/666?text=LINEN',   sizes: ['S','M','L','XL'],     description: 'フレンチリネン100%の軽やかなシャツ。オーバーサイズで着るのが今季のトレンド。' },
  { id: 7,  name: 'スウェットパーカー',        category: 'トップス',  price: 11800, color: '#d8d8d8', image: 'https://placehold.co/400x533/d8d8d8/666?text=HOODIE',  sizes: ['S','M','L','XL'],     description: '裏毛素材を使用したヘビーウェイトパーカー。ドロップショルダーのリラックスシルエット。' },
  { id: 8,  name: 'テーパードスラックス',      category: 'ボトムス',  price: 14800, color: '#c8ccd4', image: 'https://placehold.co/400x533/c8ccd4/666?text=SLACKS',  sizes: ['28','30','32','34'],   description: 'ウール混のテーパードスラックス。センタープレスで凛とした印象に。' },
  { id: 9,  name: 'ボーダーカットソー',        category: 'トップス',  price: 5800,  color: '#e8e0e8', image: 'https://placehold.co/400x533/e8e0e8/666?text=BORDER',  sizes: ['S','M','L'],          description: 'コンパクトなボーダーカットソー。コットン100%で一年中着回せる定番アイテム。' },
  { id: 10, name: 'キャンバストートバッグ',    category: 'バッグ',    price: 4800,  color: '#e8e8d8', image: 'https://placehold.co/400x533/e8e8d8/666?text=TOTE',    sizes: ['ONE SIZE'],           description: '10oz コットンキャンバスを使用したA4対応トートバッグ。使い込むほどに味が出る。' },
];

// ============================================================
// Cart（localStorage で永続化）
// ============================================================
const Cart = {
  get() {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  },
  save(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
  },
  add(product, size, quantity = 1) {
    const cart = this.get();
    const existing = cart.find(i => i.productId === product.id && i.size === size);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        color: product.color,
        image: product.image,
        size,
        quantity,
      });
    }
    this.save(cart);
    this.updateBadge();
    showToast('カートに追加しました');
  },
  remove(productId, size) {
    const cart = this.get().filter(i => !(i.productId === productId && i.size === size));
    this.save(cart);
    this.updateBadge();
  },
  clear() {
    localStorage.removeItem('cart');
    this.updateBadge();
  },
  total() {
    return this.get().reduce((sum, i) => sum + i.price * i.quantity, 0);
  },
  count() {
    return this.get().reduce((sum, i) => sum + i.quantity, 0);
  },
  updateBadge() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    const count = this.count();
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  },
};

// ============================================================
// dataLayer（GA4 / GTM 連携）
// ============================================================
window.dataLayer = window.dataLayer || [];

function dlPush(event, data) {
  dataLayer.push({ event, ...data });
  console.log('[dataLayer]', event, data); // デバッグ確認用
}

// view_item — 商品詳細ページで呼ぶ
function trackViewItem(product) {
  dlPush('view_item', {
    ecommerce: {
      items: [{
        item_id:       String(product.id),
        item_name:     product.name,
        item_category: product.category,
        price:         product.price,
        currency:      'JPY',
        quantity:      1,
      }],
    },
  });
}

// add_to_cart — カート追加ボタンで呼ぶ
function trackAddToCart(product, size, quantity = 1) {
  dlPush('add_to_cart', {
    ecommerce: {
      items: [{
        item_id:       String(product.id),
        item_name:     product.name,
        item_category: product.category,
        price:         product.price,
        currency:      'JPY',
        quantity,
        item_variant:  size,
      }],
    },
  });
}

// purchase — サンクスページで呼ぶ
function trackPurchase(cartItems, transactionId) {
  dlPush('purchase', {
    ecommerce: {
      transaction_id: transactionId,
      value:          cartItems.reduce((s, i) => s + i.price * i.quantity, 0),
      currency:       'JPY',
      items:          cartItems.map(i => ({
        item_id:      String(i.productId),
        item_name:    i.name,
        price:        i.price,
        currency:     'JPY',
        quantity:     i.quantity,
        item_variant: i.size,
      })),
    },
  });
}

// ============================================================
// UI ユーティリティ
// ============================================================
function formatPrice(price) {
  return '¥' + price.toLocaleString('ja-JP');
}

function getParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ============================================================
// 商品カードHTML生成（共通）
// ============================================================
function productCardHTML(p, linkTo = 'product.html') {
  return `
    <a class="product-card" href="${linkTo}?id=${p.id}">
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" style="width:100%; height:100%; object-fit:cover;">
      </div>
      <div class="product-category">${p.category}</div>
      <div class="product-name">${p.name}</div>
      <div class="product-price">${formatPrice(p.price)}</div>
    </a>`;
}

// ============================================================
// ページ初期化（DOMContentLoaded で各ページが呼ぶ）
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  Cart.updateBadge();
});
