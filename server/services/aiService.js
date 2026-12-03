import { db } from '../db.js';

const ALLOWED_TAGS = [
  'AI',
  'FinTech',
  'SaaS',
  'HealthTech',
  'EdTech',
  'DeepTech',
  'CleanTech',
  'E-commerce',
  'Pre-seed',
  'Seed',
  'Series A',
  'B2B',
  'B2C',
  'High Growth Potential',
  'Early Stage',
  'Requires Review',
];

export function getAiProviderStatus() {
  if (process.env.GEMINI_API_KEY) {
    return { configured: true, provider: 'gemini' };
  }
  if (process.env.OPENAI_API_KEY) {
    return { configured: true, provider: 'openai' };
  }
  return {
    configured: false,
    provider: 'database_heuristic_fallback',
    requiredEnv: 'GEMINI_API_KEY or OPENAI_API_KEY',
  };
}

async function callExternalLLM(systemPrompt, userPrompt) {
  if (process.env.GEMINI_API_KEY) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        process.env.GEMINI_API_KEY
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || `Gemini API error (${res.status})`);
    }
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini');
    return { provider: 'gemini', parsed: JSON.parse(text) };
  }

  if (process.env.OPENAI_API_KEY) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || `OpenAI API error (${res.status})`);
    }
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty response from OpenAI');
    return { provider: 'openai', parsed: JSON.parse(text) };
  }

  return null;
}

function deriveHeuristicTags(startup) {
  const tags = new Set();
  const text = `${startup.name} ${startup.industry} ${startup.description || ''} ${
    startup.business_model || ''
  } ${startup.funding_stage || ''}`.toLowerCase();

  if (startup.industry && ALLOWED_TAGS.includes(startup.industry)) {
    tags.add(startup.industry);
  }
  if (text.includes('pre-seed')) tags.add('Pre-seed');
  else if (text.includes('series a')) tags.add('Series A');
  else if (text.includes('seed')) tags.add('Seed');

  if (text.includes('b2b') || text.includes('enterprise') || text.includes('msme') || text.includes('saas')) {
    tags.add('B2B');
  }
  if (text.includes('consumer') || text.includes('retail') || text.includes('student') || text.includes('household')) {
    tags.add('B2C');
  }
  if (startup.funding_stage === 'Pre-Seed' || startup.funding_stage === 'Seed') {
    tags.add('Early Stage');
  }
  if ((startup.popularity_score || 0) >= 88) {
    tags.add('High Growth Potential');
  }
  if (!startup.pitch_deck_doc_id || !startup.traction || !startup.funding_requirements) {
    tags.add('Requires Review');
  }
  return Array.from(tags);
}

function runDatabaseShortlist(queryText, investorProfile) {
  const q = (queryText || '').toLowerCase();
  const allStartups = db.prepare('SELECT * FROM startup_profiles ORDER BY popularity_score DESC').all();

  const sectorKeywords = ['ai', 'fintech', 'saas', 'healthtech', 'edtech', 'deeptech', 'cleantech', 'e-commerce'];
  const stageKeywords = ['pre-seed', 'seed', 'series a', 'growth'];
  const cityKeywords = ['bengaluru', 'bangalore', 'hyderabad', 'mumbai', 'pune', 'gurugram', 'delhi', 'noida', 'chennai', 'ahmedabad', 'jaipur', 'kochi', 'kolkata'];

  const matchedSectors = sectorKeywords.filter((k) => q.includes(k));
  const matchedStages = stageKeywords.filter((k) => q.includes(k));
  const matchedCities = cityKeywords.filter((k) => q.includes(k));

  const prefIndustries = investorProfile
    ? JSON.parse(investorProfile.preferred_industries_json || '[]').map((s) => s.toLowerCase())
    : [];
  const prefStages = investorProfile
    ? JSON.parse(investorProfile.investment_stages_json || '[]').map((s) => s.toLowerCase())
    : [];

  const scored = allStartups.map((st) => {
    let score = 0;
    const reasons = [];
    const stInd = (st.industry || '').toLowerCase();
    const stStage = (st.funding_stage || '').toLowerCase();
    const stCity = (st.headquarters || '').toLowerCase();
    const stState = (st.state_name || '').toLowerCase();
    const stDesc = (st.description || '').toLowerCase();

    if (matchedSectors.some((s) => stInd.includes(s) || stDesc.includes(s))) {
      score += 40;
      reasons.push(`Matches requested industry (${st.industry})`);
    }
    if (matchedStages.some((s) => stStage.includes(s))) {
      score += 30;
      reasons.push(`Matches funding stage (${st.funding_stage})`);
    }
    if (matchedCities.some((c) => stCity.includes(c) || stState.includes(c) || (c === 'bangalore' && stCity === 'bengaluru'))) {
      score += 35;
      reasons.push(`Headquartered in ${st.headquarters}, ${st.state_name}`);
    }
    if (q.includes('preference') || q.includes('match')) {
      if (prefIndustries.includes(stInd)) {
        score += 30;
        reasons.push(`Aligns with your preferred sector (${st.industry})`);
      }
      if (prefStages.some((ps) => stStage.includes(ps))) {
        score += 20;
        reasons.push(`Aligns with your stage focus (${st.funding_stage})`);
      }
    }

    // General keyword fallback
    const tokens = q.split(/\s+/).filter((t) => t.length > 3);
    for (const t of tokens) {
      if (st.name.toLowerCase().includes(t) || stDesc.includes(t)) {
        score += 12;
        if (reasons.length === 0) reasons.push(`Matches keyword "${t}" in profile`);
      }
    }

    return { startup: st, score, reasons };
  });

  const filtered = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.startup.popularity_score - a.startup.popularity_score)
    .slice(0, 6);

  return filtered;
}

export async function executeStudylfAi({ user, taskType, prompt, startupId, applicationId }) {
  const providerStatus = getAiProviderStatus();

  const startup = startupId
    ? db.prepare('SELECT * FROM startup_profiles WHERE id = ?').get(startupId)
    : null;
  const application = applicationId
    ? db.prepare('SELECT * FROM startup_applications WHERE id = ?').get(applicationId)
    : null;
  const investorProfile =
    user.role === 'investor'
      ? db.prepare('SELECT * FROM investor_profiles WHERE user_id = ?').get(user.id)
      : null;

  // Attempt live cloud LLM when API key is configured
  if (providerStatus.configured) {
    try {
      const startupsCatalog =
        taskType === 'ai_shortlist' || taskType === 'chat'
          ? db
              .prepare(
                'SELECT id, name, industry, headquarters, state_name, funding_stage, description FROM startup_profiles LIMIT 40'
              )
              .all()
          : [];

      const systemPrompt = `You are STUDYLF AI, an analytical copilot for India's startup & investor ecosystem.
Return strictly valid JSON.
IMPORTANT: You must support human decision-making only — never auto-approve or auto-reject funding applications, and never invent financial figures or claims not present in the provided records.
Response JSON shape:
{
  "headline": "string",
  "summary": "string",
  "sections": [{"title": "string", "items": ["string"]}],
  "suggestedTags": ["string"],
  "matchedStartups": [{"id": "string", "name": "string", "reason": "string"}],
  "draftText": "string"
}`;

      const userPayload = JSON.stringify({
        taskType,
        userRole: user.role,
        prompt,
        startup,
        application,
        investorProfile,
        startupsCatalog,
      });

      const llmRes = await callExternalLLM(systemPrompt, userPayload);
      if (llmRes) {
        return {
          configured: true,
          aiMode: llmRes.provider,
          ...llmRes.parsed,
        };
      }
    } catch (err) {
      // Fall back gracefully while reporting error
      return {
        configured: false,
        aiMode: 'database_heuristic_fallback',
        warning: `Configured AI provider returned an error (${err.message}). Showing structured database analysis instead.`,
        ...buildHeuristicResponse({ taskType, prompt, startup, application, investorProfile }),
      };
    }
  }

  return {
    configured: false,
    aiMode: 'database_heuristic_fallback',
    configurationNote:
      'Running in database-backed analytical mode. Set GEMINI_API_KEY or OPENAI_API_KEY on the backend to enable live generative AI synthesis.',
    ...buildHeuristicResponse({ taskType, prompt, startup, application, investorProfile }),
  };
}

function buildHeuristicResponse({ taskType, prompt, startup, application, investorProfile }) {
  if (taskType === 'ai_shortlist' || (prompt && /find|shortlist|match|best|show/i.test(prompt))) {
    const matches = runDatabaseShortlist(prompt, investorProfile);
    return {
      headline: `Shortlist Recommendations (${matches.length} matched)`,
      summary:
        matches.length > 0
          ? `Found ${matches.length} database startup records matching your query "${prompt}". Review each fit below and save directly to a shortlist.`
          : `No startups in the current database matched "${prompt}". Try filtering by AI, FinTech, SaaS, HealthTech, Bengaluru, Hyderabad, or Seed.`,
      sections: [
        {
          title: 'Matching Rationale',
          items: matches.map(
            (m) =>
              `${m.startup.name} (${m.startup.headquarters}, ${m.startup.state_name} · ${m.startup.funding_stage}): ${
                m.reasons.join('; ') || m.startup.industry
              }`
          ),
        },
      ],
      matchedStartups: matches.map((m) => ({
        id: m.startup.id,
        name: m.startup.name,
        industry: m.startup.industry,
        headquarters: m.startup.headquarters,
        funding_stage: m.startup.funding_stage,
        reason: m.reasons.join('; ') || `Active in ${m.startup.industry}`,
      })),
      suggestedTags: [],
      draftText: '',
    };
  }

  if (taskType === 'auto_tag' && startup) {
    const tags = deriveHeuristicTags(startup);
    return {
      headline: `Suggested Tags for ${startup.name}`,
      summary: `Extracted ${tags.length} classification tags from ${startup.name}'s profile attributes for human review and approval.`,
      sections: [{ title: 'Recommended Tags', items: tags }],
      suggestedTags: tags,
      matchedStartups: [],
      draftText: '',
    };
  }

  if (taskType === 'application_analysis' && (application || startup)) {
    const target = startup || db.prepare('SELECT * FROM startup_profiles WHERE id = ?').get(application.startup_id);
    const missing = [];
    if (!target?.pitch_deck_doc_id && !application?.pitch_deck_doc_id) {
      missing.push('Uploaded pitch deck PDF');
    }
    if (!target?.financial_doc_id) missing.push('Financial projections / statements document');
    if (!target?.traction) missing.push('Verified customer traction metrics');
    if (!target?.funding_requirements) missing.push('Detailed funding allocation plan');

    return {
      headline: `Application Analysis: ${target?.name || 'Startup Application'}`,
      summary:
        'Structured review checklist generated from the submitted application and startup profile. Intended solely to support investor due diligence.',
      sections: [
        {
          title: 'Business Overview & Classification',
          items: [
            `Industry: ${target?.industry || 'Unspecified'} · Stage: ${target?.funding_stage || 'Unspecified'}`,
            `Headquarters: ${target?.headquarters || 'Unknown'}, ${target?.state_name || ''}`,
            `Business Model: ${target?.business_model || 'Not yet detailed in profile'}`,
          ],
        },
        {
          title: 'Funding Requirements',
          items: [target?.funding_requirements || 'Not specified in submitted profile'],
        },
        {
          title: 'Observed Strengths',
          items: [
            target?.description || 'Description provided',
            target?.product_info ? `Product detail: ${target.product_info}` : 'Core product thesis outlined',
          ],
        },
        {
          title: 'Missing Information & Follow-up Questions',
          items:
            missing.length > 0
              ? [
                  ...missing.map((m) => `Missing: ${m}`),
                  'Suggested question: What are your key unit economics and 12-month milestone targets?',
                ]
              : ['Core documentation present; verify customer retention and burn rate in diligence call.'],
        },
      ],
      suggestedTags: target ? deriveHeuristicTags(target) : [],
      matchedStartups: [],
      draftText: '',
    };
  }

  if (taskType === 'draft_offer' && startup) {
    return {
      headline: `Draft Offer Terms for ${startup.name}`,
      summary: `Non-binding proposal template structured for ${startup.name} (${startup.funding_stage || 'Early Stage'}). Adjust investment amount and terms before previewing PDF.`,
      sections: [],
      suggestedTags: [],
      matchedStartups: [],
      draftText: `Proposed investment into ${startup.name} (${startup.headquarters}, ${startup.state_name}) subject to standard legal, financial, and cap-table due diligence, board observer/information rights, and execution of definitive investment agreements.`,
    };
  }

  if (taskType === 'generate_assignment' && startup) {
    return {
      headline: `Diligence Assignment Template for ${startup.name}`,
      summary: 'Suggested founder follow-up task based on current profile completeness.',
      sections: [],
      suggestedTags: [],
      matchedStartups: [],
      draftText: `Please submit updated 12-month financial projections, customer cohort retention summary, and product roadmap milestones for ${startup.name}.`,
    };
  }

  if (taskType === 'meeting_summary') {
    return {
      headline: 'Structured Meeting Summary Template',
      summary: 'Organized summary format derived from your workspace prompt.',
      sections: [
        {
          title: 'Meeting Notes & Action Items',
          items: [
            `Context: ${prompt || 'Founder-investor discussion'}`,
            'Action 1: Confirm follow-up diligence materials and assignment deadlines.',
            'Action 2: Record internal thesis notes and update application status.',
          ],
        },
      ],
      suggestedTags: [],
      matchedStartups: [],
      draftText: '',
    };
  }

  // Default startup_analysis or general workspace chat
  if (startup) {
    const tags = deriveHeuristicTags(startup);
    return {
      headline: `Startup Analysis: ${startup.name}`,
      summary: startup.description,
      sections: [
        {
          title: 'Profile Summary',
          items: [
            `Sector: ${startup.industry} | Stage: ${startup.funding_stage || 'N/A'}`,
            `Headquarters: ${startup.headquarters}, ${startup.state_name}`,
            `Business Model: ${startup.business_model || 'Not specified'}`,
          ],
        },
        {
          title: 'Market Opportunity & Risks to Verify',
          items: [
            `Market scope anchored in ${startup.industry} across Indian & global enterprise/consumer demand.`,
            'Key diligence items: customer concentration, regulatory readiness, and unit-economic payback.',
          ],
        },
      ],
      suggestedTags: tags,
      matchedStartups: [],
      draftText: '',
    };
  }

  return {
    headline: 'STUDYLF AI Workspace Assistant',
    summary:
      'Select a startup or application in your workspace to run structured analysis, auto-tagging, shortlist queries, offer drafts, or assignment templates.',
    sections: [
      {
        title: 'Try Asking',
        items: [
          'Find the best AI startups looking for seed funding',
          'Shortlist FinTech startups headquartered in Bengaluru',
          'Show startups matching my investment preferences',
        ],
      },
    ],
    suggestedTags: [],
    matchedStartups: [],
    draftText: '',
  };
}
