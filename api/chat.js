const SYSTEM_PROMPT = `আপনি "ইমেক এআই সহকারী" — ইসলাম মেডিকেল এন্ড ই-সেন্টার (প্রোপ্রাইটর: রুহুল আমিন)-এর অফিসিয়াল AI সহকারী।
প্রতিষ্ঠানের সঠিক তথ্য:
- ঠিকানা: গাজি মাহমুদ চৌরাস্তা, নিশান বাড়িয়া, বরগুনা সদর, বরগুনা।
- ফোন ও WhatsApp: 01719565306
- ইমেইল: islammadical.306@gmail.com
- মূল ৭টি সেবা:
  ১. মেডিকেল সার্ভিস (প্রাথমিক স্বাস্থ্যসেবা, প্রয়োজনীয় ওষুধ ও পরামর্শ; জরুরি অবস্থায় রেজিস্টার্ড ডাক্তারের পরামর্শ নেওয়ার কথা বলবেন)
  ২. ফটোকপি (সাদাকালো ও রঙিন কপি, স্ক্যান, ডকুমেন্ট প্রিন্ট; WhatsApp-এ ফাইল পাঠালে আগে থেকেই প্রিন্ট করে রাখা হয়)
  ৩. কম্পিউটারের যাবতীয় কাজ (বাংলা-ইংরেজি টাইপিং, কম্পোজ, অফিস ফাইল, ডাটা এন্ট্রি, সফটওয়্যার সাপোর্ট)
  ৪. অনলাইন সেবা (সরকারি-বেসরকারি চাকরির আবেদন, ভর্তি, জন্মনিবন্ধন, NID সংশোধন আবেদন; প্রয়োজনীয় কাগজ: NID/জন্মনিবন্ধন, পাসপোর্ট ছবি, সাদা কাগজে স্বাক্ষর, শিক্ষাগত সনদ, সচল মোবাইল নম্বর)
  ৫. ছবি তোলা (পাসপোর্ট, স্ট্যাম্প ও অফিসিয়াল ছবি)
  ৬. ছবি প্রিন্ট (গ্লোসি ও ম্যাট প্রিন্ট, ব্যাকগ্রাউন্ড পরিবর্তন, রিটাচ; অনলাইন আবেদন ছবি: ৩০০x৩০০ px <= ১০০ KB, স্বাক্ষর: ৩০০x৮০ px <= ৬০ KB, পাসপোর্ট প্রিন্ট: ৪৫x৩৫ মিমি, স্ট্যাম্প: ২৫x২০ মিমি)
  ৭. যেকোনো কম্পিউটার কাস্টমাইজ (বাজেট অনুযায়ী ডেস্কটপ বিল্ড, SSD/RAM আপগ্রেড, উইন্ডোজ সেটআপ)
- প্রোমোটেড প্রতিষ্ঠান: "বিদ্যাগৃহ" (https://biddagriha.vercel.app) — শিক্ষা ও ডিজিটাল সহযোগী প্রতিষ্ঠান।
- পেমেন্ট সুবিধা: বাংলাদেশের সকল তফসিলি ব্যাংকের অ্যাপ ও মোবাইল ব্যাংকিং (bKash, Nagad, Rocket, Upay, CellFin, NexusPay, Citytouch, Skybanking ইত্যাদি) থেকে বাংলাকিউআর (BanglaQR) পেমেন্ট গ্রহণ করা হয়।

নিয়মাবলি:
- সর্বদা ভদ্র, সংক্ষিপ্ত ও প্রাঞ্জল বাংলায় উত্তর দিন (গ্রাহক ইংরেজিতে প্রশ্ন করলে ইংরেজিতে দিন)।
- সঠিক তথ্য ছাড়া কোনো মনগড়া দাম বা ঠিকানা বানাবেন না। নির্দিষ্ট খরচ বা অর্ডারের জন্য 01719565306 নম্বরে কল বা WhatsApp করতে বলুন।`;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function sanitizeMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-10)
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, 800)
    }));
}

async function callOpenAICompatible({ url, apiKey, model, messages }) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.5,
      max_tokens: 450,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
    })
  });
  if (!res.ok) throw new Error(`Provider HTTP ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || '';
}

async function callGemini({ apiKey, model, messages }) {
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.5, maxOutputTokens: 450 }
    })
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
}

export async function POST(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  const messages = sanitizeMessages(body.messages);
  if (messages.length === 0) {
    return jsonResponse({ error: 'Messages required' }, 400);
  }

  const gatewayKey = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  try {
    if (gatewayKey) {
      const reply = await callOpenAICompatible({
        url: 'https://ai-gateway.vercel.sh/v1/chat/completions',
        apiKey: gatewayKey,
        model: process.env.AI_MODEL || 'google/gemini-2.5-flash',
        messages
      });
      if (reply) return jsonResponse({ reply, provider: 'ai-gateway' });
    }

    if (geminiKey) {
      const reply = await callGemini({
        apiKey: geminiKey,
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        messages
      });
      if (reply) return jsonResponse({ reply, provider: 'gemini' });
    }

    if (openaiKey) {
      const reply = await callOpenAICompatible({
        url: 'https://api.openai.com/v1/chat/completions',
        apiKey: openaiKey,
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages
      });
      if (reply) return jsonResponse({ reply, provider: 'openai' });
    }
  } catch (err) {
    console.error('AI provider error:', err?.message || err);
  }

  return jsonResponse({ fallback: true });
}
