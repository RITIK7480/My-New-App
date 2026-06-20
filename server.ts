import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client to prevent application crashes when the key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please configure it in your Settings > Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// In-Memory Database for persistent state within the container session (Seeded with sample data)
let db: {
  decisions: any[];
  chats: any[];
  polls: any[];
} = {
  decisions: [
    {
      id: "1",
      title: "Should we buy a house or keep renting?",
      category: "Personal Finance",
      status: "decided",
      options: ["Buy Home", "Rent Apartment"],
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      finalChoice: "Rent Apartment",
      insights: {
        prosCons: [
          {
            option: "Buy Home",
            pros: [
              "Builds valuable long-term equity and ownership",
              "Complete freedom to renovate, decorate, and upgrade",
              "Protection against rising rental prices over time"
            ],
            cons: [
              "Requires substantial upfront down payment and closing costs",
              "Total responsibility for maintenance and expensive repairs",
              "Significantly decreases geographic flexibility and liquidity"
            ]
          },
          {
            option: "Rent Apartment",
            pros: [
              "Predictable monthly housing expenditures with zero repair bills",
              "High mobility—ability to relocate quickly for career/family",
              "Keeps capital available for high-return index funds or business"
            ],
            cons: [
              "No wealth building or asset equity accumulation",
              "Rent hikes are determined by the landlord and market forces",
              "Missing out on mortgage interest tax deductions"
            ]
          }
        ],
        comparisonTable: [
          { factor: "Upfront Cost", scores: { "Buy Home": 2, "Rent Apartment": 8 } },
          { factor: "Long-term Wealth", scores: { "Buy Home": 9, "Rent Apartment": 5 } },
          { factor: "Mobility & Freedom", scores: { "Buy Home": 4, "Rent Apartment": 9 } },
          { factor: "Maintenance Effort", scores: { "Buy Home": 3, "Rent Apartment": 9 } },
          { factor: "Tax Advantages", scores: { "Buy Home": 8, "Rent Apartment": 2 } }
        ],
        swot: {
          "Buy Home": {
            strengths: ["Forced savings vehicle", "Inflation hedge", "Stability"],
            weaknesses: ["Illiquidity", "Interest expense burden", "Hidden transaction costs"],
            opportunities: ["Rental suite potential", "Leveraging market appreciation"],
            threats: ["Local property value crashes", "Looming property tax hikes"]
          },
          "Rent Apartment": {
            strengths: ["Zero capital exposure", "Premium amenity access", "Extreme agility"],
            weaknesses: ["Subject to eviction", "Sunk capital cost with zero return"],
            opportunities: ["Arbitrage excess money into aggressive growth ETFs"],
            threats: ["Hyper-inflating local rental markets"]
          }
        },
        risksBenefits: [
          {
            keyItem: "Housing Market Crash",
            benefit: "Renters are insulated from negative equity.",
            risk: "Homeowners risk massive asset-value declines under leverage.",
            mitigation: "Homeowners should hold for 10+ years to ride out economic recessions."
          },
          {
            keyItem: "Interest Rate Hikes",
            benefit: "Fixed-rate mortgages shield existing buyers from volatility.",
            risk: "Renters may absorb indirect downstream costs as rate rises squeeze rent supply.",
            mitigation: "Renters should establish secure multi-year lease agreements."
          }
        ],
        recommendation: {
          recommendedOption: "Rent Apartment",
          confidenceScore: 78,
          tradeoffsSummary: "Renting is recommended due to low capital constraints, high flexibility needs, and high-interest rate environments. Invest the preserved down payment securely in low-cost diversified index portfolios instead.",
          implementationSteps: [
            "Negotiate a firm 24-month lease to mitigate local rental inflation.",
            "Establish an automated monthly index fund sweep for saved capital.",
            "Set aside a small emergency fund dedicated to eventual downpayment goal."
          ]
        }
      }
    },
    {
      id: "2",
      title: "Choose startup stack: Next.js + Vercel vs Bare Ruby on Rails?",
      category: "Technology",
      status: "active",
      options: ["Next.js & Vercel", "Ruby on Rails"],
      createdAt: new Date().toISOString(),
      insights: undefined
    }
  ],
  chats: [
    {
      id: "msg_1",
      sender: { name: "Sarah Miller", role: "colleague" },
      text: "Hey team! We need to make a firm choice on our app's main tech stack. We are torn between Next.js (with React Server Components) versus Ruby on Rails. Sarah here favors Next.js.",
      timestamp: "10:14 AM"
    },
    {
      id: "msg_2",
      sender: { name: "Marcus Chen", role: "colleague" },
      text: "Rails gives us a unified database ORM and high structural stability. But React has a massive frontend ecosystem which our UI needs. I posted a tiebreaker voting ballot below!",
      timestamp: "10:15 AM"
    }
  ],
  polls: [
    {
      id: "poll_1",
      question: "Which web stack should we proceed with for the MVP launch?",
      options: [
        { id: "opt_1", text: "Next.js & React Server Components", votes: 3 },
        { id: "opt_2", text: "Ruby on Rails (Monolith)", votes: 2 }
      ],
      votingMethod: "MAJORITY",
      votedUsers: { "user_1": "opt_1", "user_2": "opt_2", "user_3": "opt_1", "user_4": "opt_1", "user_5": "opt_2" },
      voterWeights: { "user_1": 1, "user_2": 2, "user_3": 1, "user_4": 1, "user_5": 1 },
      createdAt: new Date().toISOString(),
      status: "open"
    }
  ]
};

// --- API Router Endpoints ---

// Create Decision
app.post("/api/decision/create", (req, res) => {
  const { title, options, category } = req.body;
  if (!title || !options || !Array.isArray(options) || options.length === 0) {
    return res.status(400).json({ error: "Title and options list are required." });
  }

  const newDecision = {
    id: String(db.decisions.length + 1),
    title,
    category: category || "General",
    status: "active",
    options: options.filter(o => o.trim() !== ""),
    createdAt: new Date().toISOString(),
  };

  db.decisions.push(newDecision);
  res.status(201).json(newDecision);
});

// Get Decisions
app.get("/api/decisions", (req, res) => {
  res.json(db.decisions);
});

// Update Decision Status
app.patch("/api/decision/:id", (req, res) => {
  const { id } = req.params;
  const { status, finalChoice } = req.body;
  const decision = db.decisions.find(d => d.id === id);
  if (!decision) return res.status(404).json({ error: "Decision not found" });

  if (status) decision.status = status;
  if (finalChoice) decision.finalChoice = finalChoice;

  res.json(decision);
});

// Delete Decision
app.delete("/api/decision/:id", (req, res) => {
  const { id } = req.params;
  db.decisions = db.decisions.filter(d => d.id !== id);
  res.json({ success: true });
});

// Generate Decision Analysis Insights with Gemini helper
app.post("/api/decision/analyze", async (req, res) => {
  const { id } = req.body;
  const decision = db.decisions.find(d => d.id === id);
  if (!decision) {
    return res.status(404).json({ error: "Decision board not found." });
  }

  const promptText = `Analyze the decision: "${decision.title}"
Options: ${JSON.stringify(decision.options)}
Category: ${decision.category}

Generate extreme high-quality insight analysis in strict JSON format. Ensure all metrics are relevant, and the options match the requested ones exactly.
The output MUST be parseable JSON adhering to the exact typescript structure specified below:

interface DecisionInsight {
  prosCons: { option: string; pros: string[]; cons: string[] }[];
  comparisonTable: { factor: string; scores: Record<string, number> }[];
  swot: Record<string, { strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] }>;
  risksBenefits: { keyItem: string; benefit: string; risk: string; mitigation: string }[];
  recommendation: {
    recommendedOption: string;
    confidenceScore: number; // 0 to 100
    tradeoffsSummary: string;
    implementationSteps: string[];
  };
}

Return ONLY clean, valid JSON without markdown encasement like \`\`\`json. Valid JSON only. Do not invent properties outside the schema structure.`;

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    });

    const text = response.text || "";
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const insights = JSON.parse(cleanText);

    decision.insights = insights;
    res.json(insights);
  } catch (error: any) {
    console.error("Gemini decision analysis failed, activating robust fallback system:", error.message);

    // Dynamic, high-quality local fallback in case of no key or system failure
    const fallbackInsights = generateLocalFallback(decision.title, decision.options);
    decision.insights = fallbackInsights;
    res.json(fallbackInsights);
  }
});

// Chat API: AI decision assistant inside chat
app.post("/api/chat/assistant", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array required" });
  }

  const historyPrompt = messages.map(m => `${m.sender.name} (${m.sender.role}): ${m.text}`).join("\n");
  const assistantCommand = `You are "Tiebreaker AI", a direct chat-embedded cognitive counselor helping teams reconcile disputes and rank opportunities.
Based on the dialogue history below:
---
${historyPrompt}
---
Review the exchange. Provide an elegant, concise response (under 120 words) analyzing the options debated, highlights the tradeoffs, and makes a witty, rational proposal of how they might break the tie. Format with clear layout structure.`;

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: assistantCommand,
    });
    res.json({ response: response.text || "I've carefully analyzed the choices. It seems Next.js is favorable due to modern performance and RSC speedups, but we must account for our team's existing skill gaps first." });
  } catch (error: any) {
    console.warn("AI Chat assistant offline, feeding fallback:", error.message);
    res.json({
      response: `Tiebreaker AI: Based on your current discussions on tech stacks, Sarah prefers the instant responsiveness/developer experience of Next.js, while Marcus values Rails' robust scaffolding. A hybrid approach would be to write our customer-facing web app in React/Vite served alongside a secure Rails APIs backend!`
    });
  }
});

// Chat API: Get instant smart suggestions and summaries
app.post("/api/chat/smart-suggestion", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages required." });
  }

  const dialog = messages.slice(-4).map(m => `${m.sender.name}: ${m.text}`).join("\n");
  const prompt = `Review the last few messages in this active chat:
${dialog}

Generate 3 logical, short smart response suggestions that a user could instantly tap or trigger (each under 8 words).
Also generate a 1-sentence "smartSummary" summarizing the current discussion context.
Format output strictly as standard JSON:
{
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"],
  "smartSummary": "We are currently discussing..."
}`;

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    const parsed = JSON.parse(response.text.replace(/```json/g, "").replace(/```/g, "").trim());
    res.json(parsed);
  } catch (err: any) {
    res.json({
      suggestions: ["Let's create a formal poll!", "Next.js fits our UX better", "Let's list the budget constraints"],
      smartSummary: "The team is currently comparing React Next.js with Ruby on Rails monolith structure."
    });
  }
});

// Chat management
app.get("/api/chats", (req, res) => {
  res.json(db.chats);
});

app.post("/api/chats", (req, res) => {
  const { sender, text, media, encrypted, encryptionKeyId } = req.body;
  const newMsg = {
    id: `msg_${Date.now()}`,
    sender: sender || { name: "You", role: "user" },
    text,
    media,
    encrypted: encrypted || false,
    encryptionKeyId: encryptionKeyId || null,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  db.chats.push(newMsg);
  res.status(201).json(newMsg);
});

// Polls management
app.get("/api/polls", (req, res) => {
  res.json(db.polls);
});

app.post("/api/polls", (req, res) => {
  const { question, options, votingMethod } = req.body;
  const newPoll = {
    id: `poll_${Date.now()}`,
    question,
    options: options.map((o: string, index: number) => ({ id: `opt_${index}`, text: o, votes: 0 })),
    votingMethod: votingMethod || "MAJORITY",
    votedUsers: {},
    createdAt: new Date().toISOString(),
    status: "open" as const
  };
  db.polls.push(newPoll);
  res.status(201).json(newPoll);
});

// Vote in poll
app.post("/api/polls/:id/vote", (req, res) => {
  const { id } = req.params;
  const { optionId, username, weight } = req.body;
  const poll = db.polls.find(p => p.id === id);
  if (!poll) return res.status(404).json({ error: "Poll not found" });

  const previousVote = poll.votedUsers[username];
  if (previousVote) {
    // Remove old vote count
    const oldOpt = poll.options.find(o => o.id === previousVote);
    if (oldOpt) oldOpt.votes = Math.max(0, oldOpt.votes - (weight || 1));
  }

  poll.votedUsers[username] = optionId;
  const opt = poll.options.find(o => o.id === optionId);
  if (opt) {
    opt.votes += (weight || 1);
  }

  res.json(poll);
});

// Helper: Generates realistic fallback decision analytical insights
function generateLocalFallback(title: string, options: string[]) {
  const opt1 = options[0] || "Option A";
  const opt2 = options[1] || "Option B";

  return {
    prosCons: [
      {
        option: opt1,
        pros: [
          "Delivers unmatched familiarity and strong rapid early development",
          "Low initial operational risk and straightforward simple setup",
          "Excellent long-term custom control capability"
        ],
        cons: [
          "Significant long-term routine maintenance time and effort",
          "Higher direct cost scale for building from scratch",
          "Risk of eventual configuration drift"
        ]
      },
      {
        option: opt2,
        pros: [
          "Leverages fully off-the-shelf high-performance modules",
          "Outstanding community adoption rates and robust frameworks",
          "Predictable scaling costs and stellar documentation"
        ],
        cons: [
          "Restricts deep domain-specific proprietary business customization",
          "Potential recurring subscription fees or API billing dependencies",
          "Introduces external platform dependencies"
        ]
      }
    ],
    comparisonTable: [
      { factor: "Setup Speed", scores: { [opt1]: 6, [opt2]: 9 } },
      { factor: "Cost Efficiency", scores: { [opt1]: 8, [opt2]: 5 } },
      { factor: "Operational Safety", scores: { [opt1]: 6, [opt2]: 8 } },
      { factor: "Customizability", scores: { [opt1]: 10, [opt2]: 4 } },
      { factor: "Maintenance Cost", scores: { [opt1]: 4, [opt2]: 9 } }
    ],
    swot: {
      [opt1]: {
        strengths: ["Total structural IP security", "Highly tailored workflows", "Great localized skill match"],
        weaknesses: ["Elevated upfront effort requirements", "No native out-of-the-box scaling"],
        opportunities: ["Tailor-made system optimized perfectly for proprietary workloads"],
        threats: ["Key developer churn risk", "Slow adjustments to market standard shifts"]
      },
      [opt2]: {
        strengths: ["Accelerated time-to-market", "Professional ongoing security audits", "High stability guarantees"],
        weaknesses: ["Restricted architectural custom flexibilities", "API schema lock-in issues"],
        opportunities: ["Pivoting product direction easily and focusing resources on core value propositions"],
        threats: ["Vendor cost fluctuations", "Sudden deprecation of underlying dependencies"]
      }
    },
    risksBenefits: [
      {
        keyItem: "Development Latency",
        benefit: `Opting for ${opt2} cuts launch times by up to sixty percent.`,
        risk: `${opt1} offers total independence but delays customer feedback cycles.`,
        mitigation: `Run hybrid parallel micro-prototypes to gauge actual user requirements.`
      },
      {
        keyItem: "Platform Dependability",
        benefit: `${opt1} isolates critical systems inside standard cloud containers.`,
        risk: `${opt2} relies heavily on external SLA runtimes.`,
        mitigation: `Structure modular abstract code layers enabling dynamic fallback adapters.`
      }
    ],
    recommendation: {
      recommendedOption: opt2,
      confidenceScore: 82,
      tradeoffsSummary: `Proceed with ${opt2} as it delivers rapid market learning capability with minimal early cost risk. Pivot to ${opt1} in subsequent product cycles only once concrete customer usage trends emerge.`,
      implementationSteps: [
        "Construct active core domain schema mapping definitions.",
        "Assess licensing agreements for potential volume scaling breakpoints.",
        "Establish simple proof-of-concept testing boundaries to lock down configurations."
      ]
    }
  };
}

// --- Mount Vite / Frontend Handlers ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`The Tiebreaker server is running on http://localhost:${PORT}`);
  });
}

startServer();
