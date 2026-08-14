// AI-powered FAQ search using OpenAI
// Falls back to keyword matching if no API key is set

const FAQ_CORPUS = [
  {
    id: 'track-order',
    question: 'How do I track my order?',
    answer: 'Go to the Track Order page and enter your order number (e.g. NS1002). Your order number can be found in your order confirmation email. You\'ll see real-time shipping status and an estimated delivery date.',
    link: '/track-order',
    tags: ['track', 'order', 'shipping', 'delivery', 'where', 'status', 'package']
  },
  {
    id: 'return-item',
    question: 'How do I return an item?',
    answer: 'Visit the Returns & Refunds page, enter your order number, and check your eligibility. If eligible, click "Start a Return", choose your reason, and submit. Most items are eligible within 30 days of purchase.',
    link: '/returns',
    tags: ['return', 'send back', 'exchange', 'wrong item', 'damaged', 'unwanted']
  },
  {
    id: 'refund-time',
    question: 'How long does a refund take?',
    answer: 'Once we receive your returned item, refunds are processed within 3–5 business days. The funds will appear in your original payment method. You\'ll receive an email confirmation when the refund is issued.',
    link: '/returns',
    tags: ['refund', 'money back', 'credit', 'how long', 'when', 'payment']
  },
  {
    id: 'return-eligibility',
    question: 'Is my order eligible for a return?',
    answer: 'Most items are eligible for return within 30 days of purchase. Items must be in original condition. Sale items, digital products, and certain categories may be excluded. Check your specific order on the Returns page.',
    link: '/returns',
    tags: ['eligible', 'can I return', 'return policy', '30 days', 'window']
  },
  {
    id: 'stock-check',
    question: 'How do I check if a product is in stock?',
    answer: 'Use the Product Availability page to check stock levels. Select a product and optionally filter by color or size to see real-time inventory. Items show as In Stock, Low Stock, or Out of Stock.',
    link: '/stock',
    tags: ['stock', 'available', 'inventory', 'in stock', 'out of stock', 'size', 'color']
  },
  {
    id: 'cancel-order',
    question: 'Can I cancel or change my order?',
    answer: 'Orders can only be cancelled or modified while in "Processing" status. Once an order has shipped, it cannot be changed. Please contact our support team as quickly as possible if you need to cancel.',
    link: '/help',
    tags: ['cancel', 'change', 'modify', 'edit', 'wrong address', 'mistake']
  },
  {
    id: 'missing-package',
    question: 'My order shows as delivered but I didn\'t receive it.',
    answer: 'First check with neighbors, your building\'s mailroom, or any safe spots the carrier may have left it. If still missing after 24 hours, contact our support team within 5 days of the marked delivery date.',
    link: '/help',
    tags: ['missing', 'lost', 'delivered', 'not received', 'stolen', 'porch pirate']
  },
  {
    id: 'shipping-time',
    question: 'How long does shipping take?',
    answer: 'Standard shipping takes 3–7 business days. Express shipping takes 1–2 business days. You can check your specific estimated delivery date by tracking your order.',
    link: '/track-order',
    tags: ['shipping time', 'how long', 'arrive', 'delivery date', 'estimated', 'express', 'standard']
  },
  {
    id: 'contact-support',
    question: 'How do I contact customer support?',
    answer: 'You can email us at support@northstar.com or call 1-800-NORTHSTAR (Mon–Fri, 9am–6pm EST). For fastest resolution on order or return issues, use the self-service tools on this support center.',
    link: '/help',
    tags: ['contact', 'phone', 'email', 'agent', 'human', 'speak to', 'call']
  },
  {
    id: 'wrong-item',
    question: 'I received the wrong item.',
    answer: 'We\'re sorry about that! Please visit the Returns page and select "Wrong product received" as your return reason. We\'ll arrange a free return and send you the correct item as soon as we receive yours.',
    link: '/returns',
    tags: ['wrong item', 'incorrect', 'different product', 'mistake', 'wrong color', 'wrong size']
  }
];

function keywordSearch(query) {
  const q = query.toLowerCase();
  const scored = FAQ_CORPUS.map(item => {
    let score = 0;
    // Check question text
    if (item.question.toLowerCase().includes(q)) score += 10;
    // Check tags
    for (const tag of item.tags) {
      if (q.includes(tag) || tag.includes(q)) score += 3;
      const words = q.split(/\s+/);
      for (const word of words) {
        if (word.length > 2 && tag.includes(word)) score += 1;
      }
    }
    // Check answer text
    if (item.answer.toLowerCase().includes(q)) score += 2;
    return { ...item, score };
  });
  return scored.filter(i => i.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
}

async function aiSearch(query) {
  const OpenAI = require('openai');
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const corpus = FAQ_CORPUS.map(f => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n');

  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    max_tokens: 300,
    messages: [
      {
        role: 'system',
        content: `You are a helpful customer support assistant for Northstar Retail Co., an e-commerce company. Answer the customer's question concisely using only the information provided in the FAQ below. If the question isn't covered, say so politely and suggest they contact support. Be friendly and brief (2–3 sentences max).\n\nFAQ:\n${corpus}`
      },
      { role: 'user', content: query }
    ]
  });

  return completion.choices[0].message.content;
}

exports.searchFaq = async (req, res) => {
  const { query } = req.body;

  if (!query || query.trim().length < 2) {
    return res.status(400).json({ success: false, message: 'Query must be at least 2 characters.' });
  }

  const q = query.trim();

  // Always run keyword search for related items
  const keywordResults = keywordSearch(q);

  // Try AI if OpenAI key is available
  let aiAnswer = null;
  let aiError = null;
  if (process.env.OPENAI_API_KEY) {
    try {
      aiAnswer = await aiSearch(q);
    } catch (err) {
      console.error('[FAQ AI error]', err.message);
      aiError = 'AI search unavailable — showing keyword results only.';
    }
  }

  res.json({
    success: true,
    data: {
      query: q,
      aiAnswer,
      aiError,
      relatedFaqs: keywordResults.map(({ score, tags, ...item }) => item),
      aiEnabled: !!process.env.OPENAI_API_KEY
    }
  });
};
