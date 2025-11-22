const API_URL = "https://codeland-yourname.onrender.com/api"; // بعداً عوض می‌کنیم
// const API_URL = "local";

function getArticles() {
  return fetch(`${API_URL}/articles`).then(r => r.json());
}

function showArticles(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  getArticles().then(articles => {
    container.innerHTML = articles.map(a => `
      <div class="bg-gray-800 p-6 rounded-xl shadow hover:shadow-2xl transition">
        ${a.image ? `<img src="${a.image}" class="w-full h-48 object-cover rounded-lg mb-4">` : ''}
        <h3 class="text-xl font-bold text-green-400"><a href="article.html?id=${a.id}">${a.title}</a></h3>
        <p class="text-gray-400 my-3">${a.excerpt}</p>
        <div class="flex justify-between text-sm text-gray-500">
          <span>${a.author} • ${a.date}</span>
          <a href="article.html?id=${a.id}" class="text-green-400">ادامه →</a>
        </div>
      </div>
    `).join('');
  });

// async function getArticles() {
//     // اگه لوکال هستیم → از localStorage بخون (مثل نسخه قبلی)
//     if (API_URL === "local") {
//       let articles = localStorage.getItem('codeland_articles');
//       if (!articles) {
//         // ۵ تا مقاله دیفالت (همونایی که تو articles.json بود)
//         const defaults = [
//           { id: 1, title: "آموزش کامل HTML در ۳۰ دقیقه", excerpt: "یادگیری تمام تگ‌های مهم HTML با مثال عملی", author: "علی رضایی", date: "۱۴۰۴/۰۹/۰۱", image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800", content: "<p>HTML پایه وب...</p>" },
//           { id: 2, title: "معرفی Flexbox در CSS", excerpt: "چیدمان حرفه‌ای و ریسپانسیو بدون دردسر", author: "مریم حسینی", date: "۱۴۰۴/۰۸/۲۸", image: "https://images.unsplash.com/photo-1593720219276-0b2e946c6e4f?w=800", content: "<p>Flexbox یکی از بهترین...</p>" },
//           { id: 3, title: "جاوااسکریپت مقدماتی", excerpt: "شروع برنامه‌نویسی واقعی با JS", author: "رضا محمدی", date: "۱۴۰۴/۰۸/۲۵", image: "https://images.unsplash.com/photo-1627398242454-f134324a6cee?w=800", content: "<p>جاوااسکریپت زبان اصلی وب...</p>" },
//           { id: 4, title: "پایتون برای مبتدیان", excerpt: "چرا پایتون بهترین زبان برای شروع است؟", author: "سارا احمدی", date: "۱۴۰۴/۰۸/۲۰", image: "https://images.unsplash.com/photo-1526379096681-6d9667f0b96d?w=800", content: "<p>پایتون به خاطر خوانایی...</p>" },
//           { id: 5, title: "معرفی React.js", excerpt: "آینده توسعه وب با React", author: "امیرحسین", date: "۱۴۰۴/۰۸/۱۵", image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800", content: "<p>React یک کتابخانه قدرتمند...</p>" }
//         ];
//         localStorage.setItem('codeland_articles', JSON.stringify(defaults));
//         return defaults;
//       }
//       return JSON.parse(articles);
//     }
  
//     // اگه آنلاین شدیم → از بک‌اند بخون
//     return fetch(`${API_URL}/articles`).then(r => r.json());
//   }
}

function loadArticle() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) return;

  fetch(`${API_URL}/articles/${id}`).then(r => r.json()).then(article => {
    if (!article.id) return alert("مقاله پیدا نشد");
    document.getElementById('articleTitle').textContent = article.title;
    document.getElementById('articleAuthor').textContent = article.author + " • " + article.date;
    document.getElementById('articleContent').innerHTML = article.content;
  });

  loadComments(id);
}

function addArticle() {
  const form = document.getElementById('addArticleForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newArticle = {
      title: document.getElementById('articleTitle').value,
      excerpt: document.getElementById('articleExcerpt').value,
      content: document.getElementById('articleContent').value,
      author: document.getElementById('articleAuthor').value,
      image: document.getElementById('articleImage').value,
      category: document.getElementById('articleCategory').value
    };

    await fetch(`${API_URL}/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newArticle)
    });

    document.getElementById('successMessage').classList.remove('hidden');
    setTimeout(() => location.href = 'articles.html', 2000);
  });
}

function loadComments(articleId) {
  fetch(`${API_URL}/comments/${articleId}`).then(r => r.json()).then(comments => {
    const list = document.getElementById('commentsList');
    if (!list) return;
    list.innerHTML = comments.length ? comments.map(c => `
      <div class="bg-gray-800 p-4 rounded-lg mb-3">
        <strong class="text-green-400">${c.name}</strong>
        <p class="text-gray-300 mt-1">${c.text}</p>
        <small class="text-gray-500">${c.date}</small>
      </div>
    `).join('') : '<p class="text-gray-500">هنوز کامنتی نیست</p>';
  });
}

function submitComment() {
  const form = document.getElementById('commentForm');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = new URLSearchParams(window.location.search).get('id');
    const comment = {
      name: document.getElementById('commentName').value,
      text: document.getElementById('commentText').value
    };
    await fetch(`${API_URL}/comments/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(comment)
    });
    form.reset();
    loadComments(id);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop();
  if (page === 'index.html' || page === '') showArticles('latestArticles');
  if (page === 'articles.html') showArticles('allArticles');
  if (page === 'article.html') { loadArticle(); submitComment(); }
  if (page === 'add-article.html') addArticle();
  if (typeof hljs !== 'undefined') hljs.highlightAll();
});