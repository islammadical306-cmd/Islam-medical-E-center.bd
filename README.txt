ইসলাম মেডিকেল এন্ড ই-সেন্টার ওয়েবসাইট (ডিপ্লয়-রেডি + AI বট)

ফাইল পরিচিতি:
- index.html        : মূল ওয়েবপেজ (SEO, OpenGraph ও AI চ্যাট উইজেটসহ)
- style.css         : সম্পূর্ণ স্টাইল ও ডার্ক/লাইট থিম (AI চ্যাটবট স্টাইলসহ)
- script.js         : হিরো অ্যানিমেশন, স্লাইডার, মডাল ও থিম কন্ট্রোল
- ai-bot.js         : "ইমেক এআই সহকারী" (হাইব্রিড: লাইভ AI API + বিল্ট-ইন বাংলা স্মার্ট বট)
- api/chat.js       : Vercel Serverless AI ফাংশন (AI Gateway / Gemini / OpenAI সমর্থিত)
- vercel.json       : Vercel ডিপ্লয়মেন্ট ও cleanUrls কনফিগারেশন
- assets/           : অপ্টিমাইজড সকল ছবি, লোগো, স্বাক্ষর ও QR কোড

ডিপ্লয় করার নিয়ম (Vercel — সুপারিশকৃত):
1. টার্মিনালে এই ফোল্ডারে গিয়ে `vercel login` এবং `vercel --prod` চালান
   অথবা GitHub-এ আপলোড করে Vercel ড্যাশবোর্ড থেকে Import করুন।
2. (ঐচ্ছিক) লাইভ LLM AI চালু করতে Vercel Environment Variables-এ
   `GEMINI_API_KEY` বা `AI_GATEWAY_API_KEY` বা `OPENAI_API_KEY` যোগ করুন।
   API কী না দিলেও বটটি সম্পূর্ণভাবে বিল্ট-ইন বাংলা এআই ইঞ্জিনে কাজ করবে।

স্ট্যাটিক হোস্টিং (Netlify Drop / GitHub Pages):
- পুরো ফোল্ডারটি সরাসরি আপলোড করলেই ওয়েবসাইট ও বিল্ট-ইন AI বট চলবে।
