# Islam-medical-E-center.bd

ইসলাম মেডিকেল এন্ড ই-সেন্টার — রুহুল আমিন (গাজি মাহমুদ চৌরাস্তা, নিশান বাড়িয়া, বরগুনা সদর)।

## বৈশিষ্ট্যসমূহ
- **অপ্টিমাইজড ওয়েবসাইট:** দ্রুত লোডিংয়ের জন্য মডুলার `index.html`, `style.css`, `script.js` এবং `assets/` ফোল্ডারে ডেডুপ্লিকেটেড ছবি।
- **হাইব্রিড AI সহকারী (`ai-bot.js` ও `api/chat.js`):** বিল্ট-ইন বাংলা স্মার্ট অ্যাসিস্ট্যান্ট + Vercel Serverless Function (`/api/chat` — AI Gateway / Gemini / OpenAI সমর্থিত)।
- **Vercel ডিপ্লয়মেন্ট-রেডি:** `vercel.json` (`cleanUrls: true`, ক্যাশ ও সিকিউরিটি হেডার)।

## ডিপ্লয়মেন্ট
- **Vercel:** প্রজেক্ট ইমপোর্ট বা `vercel --prod` চালান। (ঐচ্ছিক) Environment Variables-এ `GEMINI_API_KEY`, `AI_GATEWAY_API_KEY` বা `OPENAI_API_KEY` সেট করলে লাইভ LLM চালু হবে।
- **GitHub Pages / Netlify:** সরাসরি রিপোজিটরি ডিপ্লয় করলেই স্ট্যাটিক ওয়েবসাইট ও বিল্ট-ইন বাংলা AI বট কাজ করবে।
