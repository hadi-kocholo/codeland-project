// server.js - بک‌اند ساده پروژه کدلند
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// اجازه دسترسی از فرانت‌اند
app.use(cors());
app.use(express.json());

// مسیر فایل‌ها
const articlesFile = path.join(__dirname, 'articles.json');
const commentsFile = path.join(__dirname, 'comments.json');

// بخون فایل JSON
function readJSON(file) {
  if (!fs.existsSync(file)) fs.writeFileSync(file, file === articlesFile ? '[]' : '{}');
  return JSON.parse(fs.readFileSync(file));
}

// ذخیره فایل JSON
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ۱. گرفتن همه مقاله‌ها
app.get('/api/articles', (req, res) => {
  const articles = readJSON(articlesFile);
  res.json(articles);
});

// ۲. گرفتن یه مقاله با آیدی
app.get('/api/articles/:id', (req, res) => {
  const articles = readJSON(articlesFile);
  const article = articles.find(a => a.id == req.params.id);
  res.json(article || { error: "مقاله پیدا نشد" });
});

// ۳. اضافه کردن مقاله جدید
app.post('/api/articles', (req, res) => {
  const articles = readJSON(articlesFile);
  const newArticle = {
    id: Date.now(),
    ...req.body,
    date: new Date().toLocaleDateString('fa-IR')
  };
  articles.unshift(newArticle);
  writeJSON(articlesFile, articles);
  res.json({ success: true, article: newArticle });
});

// ۴. گرفتن کامنت‌های یه مقاله
app.get('/api/comments/:articleId', (req, res) => {
  const comments = readJSON(commentsFile);
  res.json(comments[req.params.articleId] || []);
});

// ۵. اضافه کردن کامنت
app.post('/api/comments/:articleId', (req, res) => {
  const comments = readJSON(commentsFile);
  if (!comments[req.params.articleId]) comments[req.params.articleId] = [];
  
  comments[req.params.articleId].push({
    name: req.body.name,
    text: req.body.text,
    date: new Date().toLocaleDateString('fa-IR')
  });
  
  writeJSON(commentsFile, comments);
  res.json({ success: true });
});

// استارت سرور
app.listen(PORT, () => {
  console.log(`بک‌اند کدلند در حال اجراست: http://localhost:${PORT}`);
  console.log(`فرانت‌اند رو از پوشه frontend باز کن و تست کن!`);
});