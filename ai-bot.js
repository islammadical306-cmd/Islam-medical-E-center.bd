(function () {
  const PHONE = '01719565306';
  const WA_NUMBER = '8801719565306';
  const EMAIL = 'islammadical.306@gmail.com';
  const ADDRESS = 'গাজি মাহমুদ চৌরাস্তা, নিশান বাড়িয়া, বরগুনা সদর, বরগুনা';

  const toggleBtn = document.getElementById('aiBotToggle');
  const panel = document.getElementById('aiChatPanel');
  const closeBtn = document.getElementById('aiCloseBtn');
  const resetBtn = document.getElementById('aiResetBtn');
  const messagesEl = document.getElementById('aiMessages');
  const formEl = document.getElementById('aiChatForm');
  const inputEl = document.getElementById('aiChatInput');
  const sendBtn = document.getElementById('aiSendBtn');
  const modeBadge = document.getElementById('aiModeBadge');
  const chipsContainer = document.getElementById('aiQuickChips');

  if (!toggleBtn || !panel || !messagesEl || !formEl || !inputEl) return;

  const STORAGE_KEY = 'imec_ai_chat_history_v1';
  let conversation = [];
  let isSending = false;

  const WELCOME_TEXT =
    'আসসালামু আলাইকুম! আমি **ইসলাম মেডিকেল এন্ড ই-সেন্টার (রুহুল আমিন)**-এর এআই সহকারী।\n\n' +
    'মেডিকেল সার্ভিস, ফটোকপি, পাসপোর্ট/অনলাইন ছবি প্রিন্ট, সরকারি-চাকরির আবেদন কিংবা বাজেট অনুযায়ী কাস্টম কম্পিউটার—যেকোনো বিষয়ে প্রশ্ন করতে পারেন।';

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRichText(raw) {
    const safe = escapeHtml(raw);
    const lines = safe.split(/\n/);
    let html = '';
    let inList = false;

    for (const line of lines) {
      const trimmed = line.trim();
      if (/^[-•*]\s+/.test(trimmed)) {
        if (!inList) {
          html += '<ul>';
          inList = true;
        }
        const item = trimmed.replace(/^[-•*]\s+/, '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        html += `<li>${item}</li>`;
      } else {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        if (trimmed === '') {
          html += '<div style="height:6px"></div>';
        } else {
          const formatted = trimmed.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
          html += `<div>${formatted}</div>`;
        }
      }
    }
    if (inList) html += '</ul>';
    return html;
  }

  function appendMessage(role, text, actions) {
    const wrapper = document.createElement('div');
    wrapper.className = `ai-msg ${role}`;

    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble';
    if (role === 'user') {
      bubble.textContent = text;
    } else {
      bubble.innerHTML = formatRichText(text);
    }
    wrapper.appendChild(bubble);

    if (role === 'bot' && Array.isArray(actions) && actions.length > 0) {
      const actRow = document.createElement('div');
      actRow.className = 'ai-msg-actions';
      actions.forEach((act) => {
        if (act.type === 'whatsapp') {
          const a = document.createElement('a');
          a.className = 'ai-act-btn';
          a.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(act.payload || 'আসসালামুয়ালাইকুম রুহুল আমিন ভাই, সেবা সম্পর্কে জানতে চাই।')}`;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = act.label;
          actRow.appendChild(a);
        } else if (act.type === 'call') {
          const a = document.createElement('a');
          a.className = 'ai-act-btn';
          a.href = `tel:${PHONE}`;
          a.textContent = act.label;
          actRow.appendChild(a);
        } else if (act.type === 'modal') {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ai-act-btn';
          btn.textContent = act.label;
          btn.addEventListener('click', () => {
            if (typeof window.imecOpenServiceModal === 'function') {
              window.imecOpenServiceModal(act.payload || 'সাধারণ সেবা');
            }
          });
          actRow.appendChild(btn);
        } else if (act.type === 'qr') {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ai-act-btn';
          btn.textContent = act.label;
          btn.addEventListener('click', () => {
            if (typeof window.imecOpenQrModal === 'function') {
              window.imecOpenQrModal();
            }
          });
          actRow.appendChild(btn);
        } else if (act.type === 'link') {
          const a = document.createElement('a');
          a.className = 'ai-act-btn';
          a.href = act.payload || 'https://biddagriha.vercel.app';
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = act.label;
          actRow.appendChild(a);
        }
      });
      wrapper.appendChild(actRow);
    }

    messagesEl.appendChild(wrapper);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showTyping() {
    const el = document.createElement('div');
    el.id = 'aiTypingIndicator';
    el.className = 'ai-msg bot';
    el.innerHTML = '<div class="ai-bubble ai-typing"><span></span><span></span><span></span></div>';
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById('aiTypingIndicator');
    if (el) el.remove();
  }

  function saveHistory() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(conversation.slice(-16)));
    } catch (e) {}
  }

  function renderInitial() {
    messagesEl.innerHTML = '';
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          conversation = parsed;
          conversation.forEach((m) => appendMessage(m.role === 'assistant' ? 'bot' : 'user', m.content, m.actions));
          return;
        }
      }
    } catch (e) {}

    conversation = [{ role: 'assistant', content: WELCOME_TEXT }];
    appendMessage('bot', WELCOME_TEXT, [
      { type: 'modal', label: 'সেবা বুক করুন ↗', payload: 'সাধারণ সেবা' },
      { type: 'whatsapp', label: 'WhatsApp চ্যাট ↗' }
    ]);
  }

  function getLocalBotReply(query) {
    const q = query.toLowerCase().trim();

    if (/^(হাই|হ্যালো|সালাম|আসসালাম|hi|hello|hey|salam|assalam|কেমন|kemon)/.test(q) || q.includes('তুমি কে') || q.includes('who are you')) {
      return {
        reply:
          'ওয়ালাইকুম আসসালাম! আমি **ইসলাম মেডিকেল এন্ড ই-সেন্টার**-এর স্মার্ট এআই সহকারী।\n\n' +
          'আপনাকে কীভাবে সাহায্য করতে পারি?\n' +
          '- মেডিকেল সার্ভিস ও পরামর্শ\n' +
          '- ফটোকপি, স্ক্যান ও কম্পিউটারের কাজ\n' +
          '- পাসপোর্ট/অনলাইন ছবির মাপ ও প্রিন্ট\n' +
          '- কাস্টম কম্পিউটার বিল্ড পরামর্শ',
        actions: [{ type: 'modal', label: 'সেবা অনুরোধ পাঠান ↗', payload: 'সাধারণ সেবা' }]
      };
    }

    if (q.includes('সকল সেবা') || q.includes('কী কী') || q.includes('কি কি') || q.includes('service') || q.includes('কাজ করেন') || q.includes('সব সেবা')) {
      return {
        reply:
          'আমাদের কেন্দ্রে **৭টি মূল সেবা** দেওয়া হয়:\n' +
          '- **০১. মেডিকেল সার্ভিস** — প্রাথমিক স্বাস্থ্যসেবা ও প্রয়োজনীয় ওষুধ\n' +
          '- **০২. ফটোকপি** — সাদাকালো/রঙিন কপি ও ডকুমেন্ট স্ক্যান\n' +
          '- **০৩. কম্পিউটারের কাজ** — বাংলা-ইংরেজি টাইপিং, কম্পোজ ও ডাটা এন্ট্রি\n' +
          '- **০৪. অনলাইন সেবা** — চাকরি/ভর্তি আবেদন, এনআইডি ও জন্মনিবন্ধন\n' +
          '- **০৫. ছবি তোলা** — পাসপোর্ট, স্ট্যাম্প ও অফিসিয়াল ছবি\n' +
          '- **০৬. ছবি প্রিন্ট** — গ্লোসি প্রিন্ট, ব্যাকগ্রাউন্ড পরিবর্তন ও রিটাচ\n' +
          '- **০৭. কম্পিউটার কাস্টমাইজ** — বাজেট অনুযায়ী কাস্টম পিসি বিল্ড ও আপগ্রেড',
        actions: [
          { type: 'modal', label: 'সেবা নির্বাচন করুন ↗', payload: 'সাধারণ সেবা' },
          { type: 'whatsapp', label: 'WhatsApp-এ কথা বলুন ↗' }
        ]
      };
    }

    if (q.includes('ছবি') || q.includes('পাসপোর্ট') || q.includes('স্ট্যাম্প') || q.includes('ব্যাকগ্রাউন্ড') || q.includes('photo') || q.includes('passport') || q.includes('chobi') || q.includes('মাপ') || q.includes('স্বাক্ষর') || q.includes('signature')) {
      return {
        reply:
          '**ছবি তোলা ও প্রিন্টের সঠিক মাপ:**\n' +
          '- **অনলাইন আবেদন ছবি:** ৩০০×৩০০ পিক্সেল (সর্বোচ্চ ১০০ KB)\n' +
          '- **অনলাইন স্বাক্ষর:** ৩০০×৮০ পিক্সেল (সর্বোচ্চ ৬০ KB)\n' +
          '- **পাসপোর্ট সাইজ প্রিন্ট:** ৪৫×৩৫ মিমি\n' +
          '- **স্ট্যাম্প সাইজ প্রিন্ট:** ২৫×২০ মিমি\n\n' +
          'পুরোনো বা সাধারণ ছবির ব্যাকগ্রাউন্ড পরিবর্তন (সাদা/নীল) করে গ্লোসি পেপারে স্টুডিও কোয়ালিটি প্রিন্ট করা হয়।',
        actions: [
          { type: 'modal', label: 'ছবি প্রিন্ট অর্ডার করুন ↗', payload: 'ছবি প্রিন্ট' },
          { type: 'whatsapp', label: 'WhatsApp-এ ছবি পাঠান ↗', payload: 'আসসালামুয়ালাইকুম, আমি ছবি প্রিন্ট/এডিট করাতে চাই।' }
        ]
      };
    }

    if (q.includes('পিসি') || q.includes('কম্পিউটার') || q.includes('কাস্টম') || q.includes('ল্যাপটপ') || q.includes('pc') || q.includes('computer') || q.includes('build') || q.includes('গেমিং') || q.includes('বাজেট') || q.includes('ram') || q.includes('ssd')) {
      return {
        reply:
          '**কাস্টম কম্পিউটার বিল্ড ও পরামর্শ:**\n' +
          '- **অফিস ও পড়াশোনা:** সাশ্রয়ী প্রসেসর + NVMe SSD + ৮ জিবি RAM (দ্রুত ও স্মুথ কাজের জন্য)\n' +
          '- **গ্রাফিক্স ও ভিডিও এডিটিং:** শক্তিশালী মাল্টি-কোর প্রসেসর + ১৬ জিবি+ RAM + দ্রুত SSD\n' +
          '- **আপগ্রেড ও সেটআপ:** পুরোনো পিসিতে SSD/RAM আপগ্রেড ও উইন্ডোজ সেটআপ\n\n' +
          'আপনার বাজেট ও কাজের ধরন জানালে **রুহুল আমিন** সেরা পার্টস তালিকা সাজিয়ে দেবেন।',
        actions: [
          { type: 'modal', label: 'পিসি কাস্টমাইজ অনুরোধ ↗', payload: 'যেকোনো কম্পিউটার কাস্টমাইজ' },
          { type: 'whatsapp', label: 'বাজেট জানান WhatsApp-এ ↗', payload: 'আসসালামুয়ালাইকুম, আমি বাজেট অনুযায়ী একটি কম্পিউটার কাস্টমাইজ করতে চাই।' }
        ]
      };
    }

    if (q.includes('আবেদন') || q.includes('চাকরি') || q.includes('ভর্তি') || q.includes('জন্মনিবন্ধন') || q.includes('এনআইডি') || q.includes('nid') || q.includes('অনলাইন') || q.includes('online') || q.includes('ফর্ম') || q.includes('কাগজ')) {
      return {
        reply:
          '**অনলাইন আবেদনের জন্য সাথে যা রাখবেন:**\n' +
          '- জাতীয় পরিচয়পত্র (NID) বা জন্মনিবন্ধনের কপি\n' +
          '- সদ্য তোলা পাসপোর্ট সাইজ ছবি\n' +
          '- সাদা কাগজে স্বাক্ষরের কপি\n' +
          '- সকল শিক্ষাগত সনদের তথ্য\n' +
          '- একটি সচল মোবাইল নম্বর\n\n' +
          'সরাসরি কেন্দ্রে এসে অথবা WhatsApp-এ ডকুমেন্ট পাঠিয়ে নির্ভুলভাবে আবেদন করতে পারবেন।',
        actions: [
          { type: 'modal', label: 'অনলাইন সেবা বুক করুন ↗', payload: 'অনলাইন সেবা' },
          { type: 'whatsapp', label: 'ডকুমেন্ট পাঠান ↗', payload: 'আসসালামুয়ালাইকুম, আমি একটি অনলাইন আবেদন করাতে চাই।' }
        ]
      };
    }

    if (q.includes('ফটোকপি') || q.includes('প্রিন্ট') || q.includes('স্ক্যান') || q.includes('টাইপ') || q.includes('photocopy') || q.includes('print') || q.includes('scan') || q.includes('pdf')) {
      return {
        reply:
          '**ফটোকপি ও ডকুমেন্ট সেবা:**\n' +
          '- স্পষ্ট সাদাকালো ও রঙিন ফটোকপি\n' +
          '- ডকুমেন্ট স্ক্যান ও PDF/ইমেইল পাঠানো\n' +
          '- বাংলা-ইংরেজি টাইপিং ও কম্পোজ\n\n' +
          'সময় বাঁচাতে **01719565306** নম্বরে WhatsApp-এ ফাইল পাঠিয়ে দিলে আগে থেকেই প্রিন্ট রেডি করে রাখা হয়!',
        actions: [
          { type: 'whatsapp', label: 'WhatsApp-এ ফাইল পাঠান ↗', payload: 'আসসালামুয়ালাইকুম, আমি কিছু ডকুমেন্ট প্রিন্ট/ফটোকপি করাতে চাই।' },
          { type: 'modal', label: 'অর্ডার ফর্ম খুলুন ↗', payload: 'ফটোকপি' }
        ]
      };
    }

    if (q.includes('মেডিকেল') || q.includes('ওষুধ') || q.includes('ডাক্তার') || q.includes('চিকিৎসা') || q.includes('স্বাস্থ্য') || q.includes('medical') || q.includes('medicine') || q.includes('ডায়াগনস্টিক')) {
      return {
        reply:
          '**মেডিকেল সার্ভিস:**\n' +
          'ইসলাম মেডিকেল এন্ড ই-সেন্টারে প্রাথমিক স্বাস্থ্যসেবা, প্রয়োজনীয় ওষুধ এবং স্বাস্থ্যবিষয়ক প্রাথমিক পরামর্শ দেওয়া হয়।\n\n' +
          'জরুরি বা জটিল শারীরিক সমস্যায় অনুগ্রহ করে সরাসরি নিকটস্থ রেজিস্টার্ড চিকিৎসকের শরণাপন্ন হবেন। সরাসরি কথা বলতে কল করুন।',
        actions: [
          { type: 'call', label: `কল: ${PHONE}` },
          { type: 'whatsapp', label: 'WhatsApp পরামর্শ ↗', payload: 'আসসালামুয়ালাইকুম, মেডিকেল সার্ভিস সম্পর্কে জানতে চাই।' }
        ]
      };
    }

    if (q.includes('ঠিকানা') || q.includes('কোথায়') || q.includes('লোকেশন') || q.includes('address') || q.includes('location') || q.includes('thikana') || q.includes('বরগুনা') || q.includes('যোগাযোগ') || q.includes('নম্বর') || q.includes('নাম্বার') || q.includes('ইমেইল') || q.includes('email') || q.includes('whatsapp') || q.includes('কল')) {
      return {
        reply:
          '**ঠিকানা ও সরাসরি যোগাযোগ:**\n' +
          `- **প্রতিষ্ঠান:** ইসলাম মেডিকেল এন্ড ই-সেন্টার (প্রোঃ রুহুল আমিন)\n` +
          `- **ঠিকানা:** ${ADDRESS}\n` +
          `- **মোবাইল ও WhatsApp:** ${PHONE}\n` +
          `- **ইমেইল:** ${EMAIL}`,
        actions: [
          { type: 'call', label: `কল করুন: ${PHONE}` },
          { type: 'whatsapp', label: 'WhatsApp চ্যাট ↗' }
        ]
      };
    }

    if (q.includes('বিদ্যাগৃহ') || q.includes('biddagriha') || q.includes('প্রোমোট') || q.includes('promo')) {
      return {
        reply:
          '**প্রোমোটেড প্রতিষ্ঠান: বিদ্যাগৃহ (Biddagriha)**\n' +
          'বিদ্যাগৃহ হলো ইসলাম মেডিকেল এন্ড ই-সেন্টারের প্রোমোটেড শিক্ষা ও ডিজিটাল সহযোগী প্রতিষ্ঠান।\n\n' +
          '- বিদ্যাগৃহ ও আমাদের সকল সেবার পেমেন্ট **সকল ব্যাংক থেকে বাংলাকিউআর (BanglaQR)**-এর মাধ্যমে গ্রহণ করা হয়।',
        actions: [
          { type: 'link', label: 'বিদ্যাগৃহ ভিজিট করুন ↗', payload: 'https://biddagriha.vercel.app' },
          { type: 'qr', label: 'BanglaQR কোড দেখুন ↗' }
        ]
      };
    }

    if (q.includes('বাংলাকিউআর') || q.includes('banglaqr') || q.includes('qr') || q.includes('কিউআর') || q.includes('ব্যাংক') || q.includes('bank') || q.includes('পেমেন্ট') || q.includes('payment') || q.includes('বিকাশ') || q.includes('bkash') || q.includes('নগদ') || q.includes('nagad') || q.includes('রকেট')) {
      return {
        reply:
          '**সকল ব্যাংক থেকে বাংলাকিউআর (BanglaQR) পেমেন্ট সুবিধা:**\n' +
          '- বাংলাদেশের যেকোনো তফসিলি ব্যাংকের অ্যাপ (**CellFin, NexusPay, Citytouch, Skybanking, Astha** ইত্যাদি)\n' +
          '- এবং **bKash, Nagad, Rocket, Upay** থেকে একই বাংলাকিউআর স্ক্যান করে তাৎক্ষণিক পেমেন্ট করতে পারবেন।\n\n' +
          'ইসলাম মেডিকেল এন্ড ই-সেন্টার ও প্রোমোটেড **বিদ্যাগৃহ**-এর পেমেন্ট এই QR কোডে নেওয়া হয়।',
        actions: [
          { type: 'qr', label: 'BanglaQR কোড বড় করে দেখুন ↗' },
          { type: 'whatsapp', label: 'পেমেন্ট স্লিপ পাঠান ↗', payload: 'আসসালামুয়ালাইকুম, আমি বাংলাকিউআর (BanglaQR) পেমেন্ট সম্পন্ন করেছি।' }
        ]
      };
    }

    if (q.includes('দাম') || q.includes('খরচ') || q.includes('টাকা') || q.includes('চার্জ') || q.includes('কত') || q.includes('price') || q.includes('cost') || q.includes('rate') || q.includes('dam')) {
      return {
        reply:
          'আমরা প্রতিটি সেবায় স্বচ্ছ ও সাশ্রয়ী মূল্য বজায় রাখি। ফটোকপি পৃষ্ঠার সংখ্যা, ছবির সাইজ, অনলাইন ফর্ম অথবা কাস্টম পিসির পার্টস অনুযায়ী সঠিক খরচ নির্ধারিত হয়।\n\nআপনার কাজের বিবরণ WhatsApp-এ পাঠালে সাথে সাথেই নির্ভুল খরচ জানিয়ে দেওয়া হবে।',
        actions: [
          { type: 'whatsapp', label: 'খরচ জানতে মেসেজ দিন ↗', payload: 'আসসালামুয়ালাইকুম, কাজের খরচ সম্পর্কে জানতে চাই।' },
          { type: 'modal', label: 'বিবরণ পাঠান ↗', payload: 'সাধারণ সেবা' }
        ]
      };
    }

    return {
      reply:
        'আপনার প্রশ্নটির জন্য ধন্যবাদ! আমি ইসলাম মেডিকেল এন্ড ই-সেন্টারের সেবা, ছবির মাপ, অনলাইন আবেদন, ফটোকপি, কাস্টম পিসি এবং যোগাযোগ সংক্রান্ত তথ্য দিতে পারি।\n\nসরাসরি বিস্তারিত জানতে চাইলে আপনার প্রশ্নটি **WhatsApp**-এ পাঠাতে পারেন বা কল করতে পারেন।',
      actions: [
        { type: 'whatsapp', label: 'WhatsApp-এ জিজ্ঞাসা করুন ↗', payload: `আসসালামুয়ালাইকুম রুহুল আমিন ভাই, আমার প্রশ্ন: ${query}` },
        { type: 'call', label: `কল: ${PHONE}` }
      ]
    };
  }

  async function askBot(userText) {
    if (isSending) return;
    isSending = true;
    sendBtn.disabled = true;

    appendMessage('user', userText);
    conversation.push({ role: 'user', content: userText });
    saveHistory();

    showTyping();

    let result = null;
    const canTryApi = window.location.protocol === 'http:' || window.location.protocol === 'https:';

    if (canTryApi) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: conversation.slice(-8).map((m) => ({
              role: m.role,
              content: m.content
            }))
          }),
          signal: controller.signal
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.reply && !data.fallback) {
            result = {
              reply: data.reply,
              actions: [{ type: 'whatsapp', label: 'WhatsApp-এ যোগাযোগ ↗' }]
            };
            if (modeBadge) modeBadge.textContent = 'AI লাইভ • স্মার্ট সহকারী';
          }
        }
      } catch (e) {
        // Silently fall back to built-in Bengali AI engine
      } finally {
        clearTimeout(timer);
      }
    }

    if (!result) {
      await new Promise((r) => setTimeout(r, 320));
      result = getLocalBotReply(userText);
    }

    removeTyping();
    appendMessage('bot', result.reply, result.actions);
    conversation.push({ role: 'assistant', content: result.reply, actions: result.actions });
    saveHistory();

    isSending = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }

  function openChat() {
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
    setTimeout(() => inputEl.focus(), 120);
  }

  function closeChat() {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  toggleBtn.addEventListener('click', () => {
    if (panel.classList.contains('open')) closeChat();
    else openChat();
  });
  closeBtn.addEventListener('click', closeChat);

  resetBtn.addEventListener('click', () => {
    try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) {}
    renderInitial();
  });

  if (chipsContainer) {
    chipsContainer.querySelectorAll('.ai-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const prompt = chip.dataset.prompt;
        if (prompt) askBot(prompt);
      });
    });
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = inputEl.value.trim();
    if (!val) return;
    inputEl.value = '';
    askBot(val);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('open')) {
      closeChat();
    }
  });

  renderInitial();
})();
