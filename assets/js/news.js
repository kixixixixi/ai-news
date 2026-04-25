const RSS_URL = 'https://news.google.com/rss/search?q=AI&hl=ja&gl=JP&ceid=JP:ja';
const API = 'https://api.rss2json.com/v1/api.json?rss_url=';

function formatDate(str) {
  const d = new Date(str);
  if (isNaN(d)) return str;
  return d.toLocaleDateString('ja-JP', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function safeUrl(url) {
  try {
    const { protocol } = new URL(url);
    return protocol === 'https:' || protocol === 'http:' ? url : '#';
  } catch { return '#'; }
}

function splitTitleSource(title) {
  const parts = title.split(' - ');
  if (parts.length < 2) return { cleanTitle: title, source: '' };
  return {
    source: parts[parts.length - 1],
    cleanTitle: parts.slice(0, -1).join(' - ')
  };
}

function createCard(item) {
  const { cleanTitle, source } = splitTitleSource(item.title);

  const article = document.createElement('article');
  article.className = 'news-card';

  const h2 = document.createElement('h2');
  h2.className = 'news-card-title';
  const a = document.createElement('a');
  a.href = safeUrl(item.link);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = cleanTitle;
  h2.appendChild(a);

  const meta = document.createElement('div');
  meta.className = 'news-card-meta';

  if (source) {
    const srcEl = document.createElement('span');
    srcEl.className = 'news-card-source';
    srcEl.textContent = source;
    meta.appendChild(srcEl);
  }

  const time = document.createElement('time');
  time.className = 'news-card-date';
  time.dateTime = item.pubDate;
  time.textContent = formatDate(item.pubDate);
  meta.appendChild(time);

  article.appendChild(h2);
  article.appendChild(meta);

  return article;
}

async function loadNews() {
  const status = document.getElementById('status');
  const newsEl = document.getElementById('news');

  try {
    const res = await fetch(API + encodeURIComponent(RSS_URL));
    if (!res.ok) throw new Error(res.status);

    const data = await res.json();
    if (data.status !== 'ok' || !data.items?.length) throw new Error('no items');

    status.classList.add('hidden');
    data.items.forEach(item => newsEl.appendChild(createCard(item)));
  } catch {
    status.classList.add('error');
    status.innerHTML = 'ニュースを読み込めませんでした。<button onclick="location.reload()">再読み込み</button>';
  }
}

loadNews();
