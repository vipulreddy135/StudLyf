import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { db, initSchema, seedInitialData, UPLOAD_DIR } from './db.js';
import { requireAuth, requireRole, signToken, verifyToken } from './auth.js';
import {
  createNotificationAndEmail,
  getEmailProviderConfig,
  sendTransactionalEmail,
} from './services/emailService.js';
import { generateOfferPdfBuffer } from './services/pdfService.js';
import { executeStudylfAi, getAiProviderStatus } from './services/aiService.js';

initSchema();
seedInitialData();

const app = express();
app.use(cors());
app.use(express.json({ limit: '4mb' }));

// Configure safe file upload storage
const ALLOWED_MIME = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/svg+xml',
  'image/webp',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv',
]);

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, UPLOAD_DIR),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  fileFilter: (_, file, cb) => {
    if (ALLOWED_MIME.has(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported file type. Allowed: PDF, PNG, JPG, SVG, WEBP, DOCX, XLSX, CSV.'));
  },
});

// Helper to map startup DB row cleanly for frontend components
function formatStartupRow(row) {
  if (!row) return null;
  const tags = db
    .prepare('SELECT id, tag, source, approved FROM tags WHERE startup_id = ? AND approved = 1')
    .all(row.id);
  return {
    id: row.id,
    ownerUserId: row.owner_user_id,
    name: row.name,
    logo: row.logo_url || '',
    description: row.description,
    shortDescription: row.description,
    website: row.website || '',
    industry: row.industry,
    category: row.industry,
    stateId: row.state_id,
    stateName: row.state_name,
    headquarters: row.headquarters,
    city: row.headquarters,
    location: `${row.headquarters}, ${row.state_name}`,
    foundingYear: row.founding_year,
    founders: row.founder_details || 'Founding Team',
    teamMembers: JSON.parse(row.team_members_json || '[]'),
    businessModel: row.business_model || '',
    productInfo: row.product_info || '',
    traction: row.traction || '',
    stage: row.funding_stage || 'Seed',
    fundingStage: row.funding_stage || 'Seed',
    fundingRequirements: row.funding_requirements || '',
    fundingAsk: row.funding_stage || 'Seed',
    pitchDeckDocId: row.pitch_deck_doc_id || null,
    financialDocId: row.financial_doc_id || null,
    isVerified: Boolean(row.is_verified),
    popularityScore: row.popularity_score || 80,
    tags,
  };
}

// ------------------------------------------------------------------
// HEALTH & SYSTEM CAPABILITIES
// ------------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    database: 'sqlite',
    ai: getAiProviderStatus(),
    email: getEmailProviderConfig(),
  });
});

// ------------------------------------------------------------------
// AUTHENTICATION & REGISTRATION (FOUNDER / INVESTOR / MENTOR / EXPERT)
// ------------------------------------------------------------------
app.post('/api/auth/register', async (req, res) => {
  try {
    const {
      role,
      fullName,
      email,
      phone,
      password,
      // Founder fields
      startupName,
      website,
      industry,
      stateId,
      stateName,
      headquarters,
      foundingYear,
      fundingStage,
      fundingRequirements,
      startupDescription,
      pitchDeckDocId,
      // Investor fields
      organization,
      investorType,
      location,
      preferredIndustries,
      investmentStages,
      investmentRange,
      portfolioInfo,
      investmentPreferences,
      // Mentor / Expert fields
      experienceYears,
      expertise,
      expertCategory,
      profileDescription,
      availability,
      linkedin,
    } = req.body || {};

    if (!['founder', 'investor', 'mentor', 'expert'].includes(role)) {
      return res.status(400).json({ error: 'Invalid registration role.' });
    }
    if (!fullName?.trim() || !email?.trim() || !password || password.length < 6) {
      return res
        .status(400)
        .json({ error: 'Full name, valid email, and password (min 6 characters) are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const userId = `usr-${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const passwordHash = await bcrypt.hash(password, 10);

    db.prepare(`
      INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(userId, fullName.trim(), normalizedEmail, phone?.trim() || '', passwordHash, role, now);

    if (role === 'founder') {
      if (!startupName?.trim() || !industry?.trim() || !headquarters?.trim() || !startupDescription?.trim()) {
        db.prepare('DELETE FROM users WHERE id = ?').run(userId);
        return res.status(400).json({
          error: 'Startup name, industry, headquarters, and description are required for founders.',
        });
      }

      db.prepare(`
        INSERT INTO founder_profiles (user_id, bio, linkedin, location)
        VALUES (?, ?, ?, ?)
      `).run(userId, startupDescription.trim(), linkedin?.trim() || '', `${headquarters.trim()}, ${stateName || ''}`);

      const startupId = `stp-${crypto.randomUUID()}`;
      const cleanWebsite = website?.trim()
        ? website.trim().startsWith('http')
          ? website.trim()
          : `https://${website.trim()}`
        : '';

      db.prepare(`
        INSERT INTO startup_profiles (
          id, owner_user_id, name, logo_url, description, website, industry,
          state_id, state_name, headquarters, founding_year, founder_details,
          funding_stage, funding_requirements, pitch_deck_doc_id, is_verified,
          popularity_score, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 75, ?, ?)
      `).run(
        startupId,
        userId,
        startupName.trim(),
        '',
        startupDescription.trim(),
        cleanWebsite,
        industry.trim(),
        stateId || 'ka',
        stateName || 'Karnataka',
        headquarters.trim(),
        foundingYear ? Number(foundingYear) : null,
        fullName.trim(),
        fundingStage || 'Pre-Seed',
        fundingRequirements?.trim() || '',
        pitchDeckDocId || null,
        now,
        now
      );
    } else if (role === 'investor') {
      db.prepare(`
        INSERT INTO investor_profiles (
          user_id, organization, investor_type, website, location,
          preferred_industries_json, investment_stages_json, investment_range,
          portfolio_info, investment_preferences
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        userId,
        organization?.trim() || '',
        investorType?.trim() || 'Angel Investor',
        website?.trim() || '',
        location?.trim() || '',
        JSON.stringify(Array.isArray(preferredIndustries) ? preferredIndustries : []),
        JSON.stringify(Array.isArray(investmentStages) ? investmentStages : []),
        investmentRange?.trim() || '',
        portfolioInfo?.trim() || '',
        investmentPreferences?.trim() || ''
      );

      db.prepare(`
        INSERT INTO shortlists (id, investor_user_id, name, created_at)
        VALUES (?, ?, ?, ?)
      `).run(`sl-${crypto.randomUUID()}`, userId, 'Primary Watchlist', now);
    } else if (role === 'mentor') {
      db.prepare(`
        INSERT INTO mentors (
          id, user_id, name, email, experience_years, expertise, industry,
          organization, description, availability, linkedin
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `mtr-${crypto.randomUUID()}`,
        userId,
        fullName.trim(),
        normalizedEmail,
        experienceYears?.trim() || '',
        expertise?.trim() || '',
        industry?.trim() || 'Cross-Sector',
        organization?.trim() || '',
        profileDescription?.trim() || '',
        availability?.trim() || 'By Appointment',
        linkedin?.trim() || ''
      );
    } else if (role === 'expert') {
      db.prepare(`
        INSERT INTO experts (
          id, user_id, name, email, category, experience_years, expertise,
          industry, organization, description, availability, linkedin
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `exp-${crypto.randomUUID()}`,
        userId,
        fullName.trim(),
        normalizedEmail,
        expertCategory?.trim() || 'Legal',
        experienceYears?.trim() || '',
        expertise?.trim() || '',
        industry?.trim() || 'Cross-Sector',
        organization?.trim() || '',
        profileDescription?.trim() || '',
        availability?.trim() || 'By Appointment',
        linkedin?.trim() || ''
      );
    }

    const emailNotification = await createNotificationAndEmail({
      userId,
      recipientEmail: normalizedEmail,
      type: 'registration',
      title: 'Welcome to STUDYLF',
      body: `Hello ${fullName.trim()}, your ${role} account on STUDYLF has been registered successfully.`,
    });

    const user = db
      .prepare('SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = ?')
      .get(userId);
    const token = signToken(user);

    res.status(201).json({
      token,
      user,
      emailNotification: emailNotification.emailResult,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: 'Please complete all required fields.',
        code: 'MISSING_FIELDS',
      });
    }

    let row;
    try {
      row = db
        .prepare('SELECT id, full_name, email, phone, role, password_hash, created_at FROM users WHERE email = ?')
        .get(email.trim().toLowerCase());
    } catch (dbErr) {
      console.error('[AUTH_LOGIN_DB_ERROR]', {
        message: dbErr?.message || 'Database query failed',
        code: dbErr?.code || 'DB_ERROR',
      });
      return res.status(503).json({
        error: 'Unable to connect to the server.',
        code: 'DB_UNAVAILABLE',
      });
    }

    if (!row || !row.password_hash || typeof row.password_hash !== 'string') {
      return res.status(401).json({
        error: 'Incorrect email or password.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    let passwordMatches = false;
    try {
      passwordMatches = await bcrypt.compare(password, row.password_hash);
    } catch (bcryptErr) {
      console.error('[AUTH_BCRYPT_ERROR]', {
        userId: row.id,
        message: bcryptErr?.message || 'Password verification failed',
      });
      return res.status(500).json({
        error: 'Something went wrong. Please try again.',
        code: 'AUTH_VERIFICATION_ERROR',
      });
    }

    if (!passwordMatches) {
      return res.status(401).json({
        error: 'Incorrect email or password.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const user = {
      id: row.id,
      full_name: row.full_name,
      email: row.email,
      phone: row.phone,
      role: row.role,
      created_at: row.created_at,
    };

    const token = signToken(user);
    return res.json({ token, user });
  } catch (err) {
    console.error('[AUTH_LOGIN_UNEXPECTED_ERROR]', {
      message: err?.message || 'Unexpected login failure',
    });
    return res.status(500).json({
      error: 'Something went wrong. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// ------------------------------------------------------------------
// PUBLIC DIRECTORY & OPPORTUNITIES
// ------------------------------------------------------------------
app.get('/api/startups', (req, res) => {
  const { q = '', industry = 'All', stage = 'All Stages', stateId = '', page = '1', limit = '50' } = req.query;
  let rows = db.prepare('SELECT * FROM startup_profiles ORDER BY popularity_score DESC, created_at DESC').all();

  const search = String(q).trim().toLowerCase();
  if (search) {
    rows = rows.filter(
      (r) =>
        r.name.toLowerCase().includes(search) ||
        r.description.toLowerCase().includes(search) ||
        r.industry.toLowerCase().includes(search) ||
        r.headquarters.toLowerCase().includes(search) ||
        r.state_name.toLowerCase().includes(search) ||
        (r.founder_details || '').toLowerCase().includes(search)
    );
  }
  if (industry && industry !== 'All') {
    rows = rows.filter((r) => r.industry === industry);
  }
  if (stage && stage !== 'All Stages') {
    rows = rows.filter((r) => r.funding_stage === stage);
  }
  if (stateId) {
    rows = rows.filter((r) => r.state_id === stateId);
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.max(1, Math.min(100, Number(limit) || 50));
  const total = rows.length;
  const paginated = rows.slice((pageNum - 1) * limitNum, pageNum * limitNum).map(formatStartupRow);

  res.json({
    total,
    page: pageNum,
    limit: limitNum,
    startups: paginated,
  });
});

app.get('/api/opportunities', (req, res) => {
  const grants = db.prepare('SELECT * FROM grants').all();
  const mentors = db.prepare('SELECT * FROM mentors').all();
  const experts = db.prepare('SELECT * FROM experts').all();
  const investors = db
    .prepare(`
      SELECT u.id, u.full_name, ip.organization, ip.investor_type, ip.website,
             ip.location, ip.preferred_industries_json, ip.investment_stages_json,
             ip.investment_range, ip.portfolio_info, ip.investment_preferences
      FROM users u
      JOIN investor_profiles ip ON ip.user_id = u.id
      WHERE u.role = 'investor'
    `)
    .all()
    .map((inv) => ({
      id: inv.id,
      name: inv.full_name,
      organization: inv.organization,
      investorType: inv.investor_type,
      website: inv.website,
      location: inv.location,
      preferredIndustries: JSON.parse(inv.preferred_industries_json || '[]'),
      investmentStages: JSON.parse(inv.investment_stages_json || '[]'),
      investmentRange: inv.investment_range,
      portfolioInfo: inv.portfolio_info,
      investmentPreferences: inv.investment_preferences,
    }));

  res.json({ grants, investors, mentors, experts });
});

// ------------------------------------------------------------------
// SECURE DOCUMENT UPLOAD & RBAC DOWNLOAD
// ------------------------------------------------------------------
app.post('/api/documents/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No valid file provided.' });
  }

  let ownerId = 'usr-founder-demo';
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    try {
      const payload = verifyToken(header.slice(7));
      if (payload?.sub) ownerId = payload.sub;
    } catch {
      return res.status(401).json({ error: 'Invalid session token for upload.' });
    }
  }

  const docId = `doc-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const category = req.body?.category || 'general';

  db.prepare(`
    INSERT INTO uploaded_documents (id, owner_user_id, original_name, stored_name, mime_type, size_bytes, category, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    docId,
    ownerId,
    req.file.originalname,
    req.file.filename,
    req.file.mimetype,
    req.file.size,
    category,
    now
  );

  return res.status(201).json({
    id: docId,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    category,
  });
});

app.get('/api/documents/:id', requireAuth, (req, res) => {
  const doc = db.prepare('SELECT * FROM uploaded_documents WHERE id = ?').get(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  // RBAC: owner OR investor/founder connected via an application, assignment, or offer
  const isOwner = doc.owner_user_id === req.user.id;
  const hasAppAccess = db
    .prepare(`
      SELECT id FROM startup_applications
      WHERE (pitch_deck_doc_id = ? OR startup_id IN (SELECT id FROM startup_profiles WHERE pitch_deck_doc_id = ? OR financial_doc_id = ?))
        AND (founder_user_id = ? OR investor_user_id = ?)
    `)
    .get(doc.id, doc.id, doc.id, req.user.id, req.user.id);
  const hasAssignmentAccess = db
    .prepare(`
      SELECT id FROM assignments
      WHERE (attachment_doc_id = ? OR submission_doc_id = ?)
        AND (founder_user_id = ? OR investor_user_id = ?)
    `)
    .get(doc.id, doc.id, req.user.id, req.user.id);

  if (!isOwner && !hasAppAccess && !hasAssignmentAccess) {
    return res.status(403).json({ error: 'You are not authorized to access this document.' });
  }

  const filePath = path.join(UPLOAD_DIR, doc.stored_name);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing on storage.' });

  res.setHeader('Content-Type', doc.mime_type);
  res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(doc.original_name)}"`);
  fs.createReadStream(filePath).pipe(res);
});

// ------------------------------------------------------------------
// NETWORK REQUESTS (MENTORS & EXPERTS)
// ------------------------------------------------------------------
app.post('/api/network/requests', requireAuth, async (req, res) => {
  const { targetType, targetId, topic, preferredTime } = req.body || {};
  if (!['mentor', 'expert'].includes(targetType) || !targetId || !topic?.trim()) {
    return res.status(400).json({ error: 'Target type, target ID, and topic are required.' });
  }
  const table = targetType === 'mentor' ? 'mentors' : 'experts';
  const target = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(targetId);
  if (!target) return res.status(404).json({ error: `${targetType} not found.` });

  const id = `req-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO mentorship_requests (id, target_type, target_id, requester_user_id, topic, preferred_time, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'Requested', ?)
  `).run(id, targetType, targetId, req.user.id, topic.trim(), preferredTime?.trim() || '', now);

  const emailRes = await sendTransactionalEmail({
    to: target.email,
    subject: `[STUDYLF] New ${targetType} session request from ${req.user.full_name}`,
    text: `Topic: ${topic.trim()}\nPreferred Time: ${preferredTime || 'Flexible'}\nRequester: ${req.user.full_name} (${req.user.email})`,
  });

  res.status(201).json({
    request: { id, targetType, targetId, topic, preferredTime, status: 'Requested', createdAt: now },
    emailResult: emailRes,
  });
});

// ------------------------------------------------------------------
// FOUNDER WORKSPACE ENDPOINTS (RBAC: FOUNDER ONLY)
// ------------------------------------------------------------------
app.get('/api/founder/workspace', requireAuth, requireRole('founder'), (req, res) => {
  const startupRow = db
    .prepare('SELECT * FROM startup_profiles WHERE owner_user_id = ? ORDER BY updated_at DESC LIMIT 1')
    .get(req.user.id);

  const applications = db
    .prepare(`
      SELECT a.*, sp.name AS startup_name, u.full_name AS investor_name, ip.organization AS investor_org
      FROM startup_applications a
      JOIN startup_profiles sp ON sp.id = a.startup_id
      JOIN users u ON u.id = a.investor_user_id
      LEFT JOIN investor_profiles ip ON ip.user_id = a.investor_user_id
      WHERE a.founder_user_id = ?
      ORDER BY a.updated_at DESC
    `)
    .all(req.user.id);

  const grantApplications = db
    .prepare(`
      SELECT ga.*, g.title AS grant_title, g.provider AS grant_provider, g.deadline AS grant_deadline
      FROM grant_applications ga
      JOIN grants g ON g.id = ga.grant_id
      WHERE ga.founder_user_id = ?
      ORDER BY ga.created_at DESC
    `)
    .all(req.user.id);

  const assignments = db
    .prepare(`
      SELECT asg.*, sp.name AS startup_name, u.full_name AS investor_name, ip.organization AS investor_org
      FROM assignments asg
      JOIN startup_profiles sp ON sp.id = asg.startup_id
      JOIN users u ON u.id = asg.investor_user_id
      LEFT JOIN investor_profiles ip ON ip.user_id = asg.investor_user_id
      WHERE asg.founder_user_id = ?
      ORDER BY asg.due_date ASC
    `)
    .all(req.user.id);

  const meetings = db
    .prepare(`
      SELECT m.*, u.full_name AS investor_name, ip.organization AS investor_org
      FROM meetings m
      LEFT JOIN users u ON u.id = m.investor_user_id
      LEFT JOIN investor_profiles ip ON ip.user_id = m.investor_user_id
      WHERE m.founder_user_id = ?
      ORDER BY m.scheduled_at ASC
    `)
    .all(req.user.id);

  const offers = db
    .prepare(`
      SELECT o.*, sp.name AS startup_name, u.full_name AS investor_name, ip.organization AS investor_org
      FROM investment_offers o
      JOIN startup_profiles sp ON sp.id = o.startup_id
      JOIN users u ON u.id = o.investor_user_id
      LEFT JOIN investor_profiles ip ON ip.user_id = o.investor_user_id
      WHERE o.founder_user_id = ? AND o.status != 'Draft'
      ORDER BY o.updated_at DESC
    `)
    .all(req.user.id);

  const documents = db
    .prepare('SELECT id, original_name, mime_type, size_bytes, category, created_at FROM uploaded_documents WHERE owner_user_id = ? ORDER BY created_at DESC')
    .all(req.user.id);

  const mentorshipRequests = db
    .prepare('SELECT * FROM mentorship_requests WHERE requester_user_id = ? ORDER BY created_at DESC')
    .all(req.user.id);

  const notifications = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.user.id);

  res.json({
    startup: formatStartupRow(startupRow),
    applications,
    grantApplications,
    assignments,
    meetings,
    offers,
    documents,
    mentorshipRequests,
    notifications,
  });
});

app.put('/api/founder/startup', requireAuth, requireRole('founder'), (req, res) => {
  const {
    name,
    logoUrl,
    description,
    website,
    industry,
    stateId,
    stateName,
    headquarters,
    foundingYear,
    founderDetails,
    teamMembers,
    businessModel,
    productInfo,
    traction,
    fundingStage,
    fundingRequirements,
    pitchDeckDocId,
    financialDocId,
  } = req.body || {};

  if (!name?.trim() || !description?.trim() || !industry?.trim() || !headquarters?.trim()) {
    return res
      .status(400)
      .json({ error: 'Startup name, description, industry, and headquarters are required.' });
  }

  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT id FROM startup_profiles WHERE owner_user_id = ? LIMIT 1')
    .get(req.user.id);

  if (existing) {
    db.prepare(`
      UPDATE startup_profiles SET
        name = ?, logo_url = ?, description = ?, website = ?, industry = ?,
        state_id = ?, state_name = ?, headquarters = ?, founding_year = ?,
        founder_details = ?, team_members_json = ?, business_model = ?,
        product_info = ?, traction = ?, funding_stage = ?, funding_requirements = ?,
        pitch_deck_doc_id = COALESCE(?, pitch_deck_doc_id),
        financial_doc_id = COALESCE(?, financial_doc_id),
        updated_at = ?
      WHERE id = ? AND owner_user_id = ?
    `).run(
      name.trim(),
      logoUrl?.trim() || '',
      description.trim(),
      website?.trim() || '',
      industry.trim(),
      stateId || 'ka',
      stateName || 'Karnataka',
      headquarters.trim(),
      foundingYear ? Number(foundingYear) : null,
      founderDetails?.trim() || req.user.full_name,
      JSON.stringify(Array.isArray(teamMembers) ? teamMembers : []),
      businessModel?.trim() || '',
      productInfo?.trim() || '',
      traction?.trim() || '',
      fundingStage || 'Seed',
      fundingRequirements?.trim() || '',
      pitchDeckDocId || null,
      financialDocId || null,
      now,
      existing.id,
      req.user.id
    );
    const updated = db.prepare('SELECT * FROM startup_profiles WHERE id = ?').get(existing.id);
    return res.json({ startup: formatStartupRow(updated) });
  }

  const id = `stp-${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO startup_profiles (
      id, owner_user_id, name, logo_url, description, website, industry,
      state_id, state_name, headquarters, founding_year, founder_details,
      team_members_json, business_model, product_info, traction, funding_stage,
      funding_requirements, pitch_deck_doc_id, financial_doc_id, is_verified,
      popularity_score, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 75, ?, ?)
  `).run(
    id,
    req.user.id,
    name.trim(),
    logoUrl?.trim() || '',
    description.trim(),
    website?.trim() || '',
    industry.trim(),
    stateId || 'ka',
    stateName || 'Karnataka',
    headquarters.trim(),
    foundingYear ? Number(foundingYear) : null,
    founderDetails?.trim() || req.user.full_name,
    JSON.stringify(Array.isArray(teamMembers) ? teamMembers : []),
    businessModel?.trim() || '',
    productInfo?.trim() || '',
    traction?.trim() || '',
    fundingStage || 'Seed',
    fundingRequirements?.trim() || '',
    pitchDeckDocId || null,
    financialDocId || null,
    now,
    now
  );
  const created = db.prepare('SELECT * FROM startup_profiles WHERE id = ?').get(id);
  res.status(201).json({ startup: formatStartupRow(created) });
});

app.post('/api/founder/applications', requireAuth, requireRole('founder'), async (req, res) => {
  const { investorUserId, pitchNote, pitchDeckDocId } = req.body || {};
  const startup = db
    .prepare('SELECT * FROM startup_profiles WHERE owner_user_id = ? LIMIT 1')
    .get(req.user.id);
  if (!startup) {
    return res.status(400).json({ error: 'Please complete your startup profile before applying.' });
  }
  const investor = db
    .prepare("SELECT * FROM users WHERE id = ? AND role = 'investor'")
    .get(investorUserId);
  if (!investor) {
    return res.status(404).json({ error: 'Investor not found.' });
  }

  const id = `app-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO startup_applications (
      id, startup_id, founder_user_id, investor_user_id, status, pitch_note,
      pitch_deck_doc_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, 'Received', ?, ?, ?, ?)
  `).run(
    id,
    startup.id,
    req.user.id,
    investor.id,
    pitchNote?.trim() || '',
    pitchDeckDocId || startup.pitch_deck_doc_id || null,
    now,
    now
  );

  await createNotificationAndEmail({
    userId: investor.id,
    recipientEmail: investor.email,
    type: 'application_received',
    title: `New Startup Application: ${startup.name}`,
    body: `${startup.name} (${startup.industry}, ${startup.headquarters}) submitted an application.\n\nPitch note: ${
      pitchNote || 'See full profile inside Investor Workspace.'
    }`,
  });

  res.status(201).json({ applicationId: id, status: 'Received' });
});

app.post('/api/founder/grants/:grantId/apply', requireAuth, requireRole('founder'), async (req, res) => {
  const { statement, documentId } = req.body || {};
  const grant = db.prepare('SELECT * FROM grants WHERE id = ?').get(req.params.grantId);
  if (!grant) return res.status(404).json({ error: 'Grant not found' });
  if (!statement?.trim()) {
    return res.status(400).json({ error: 'Application statement is required.' });
  }

  const startup = db
    .prepare('SELECT id FROM startup_profiles WHERE owner_user_id = ? LIMIT 1')
    .get(req.user.id);

  const id = `ga-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO grant_applications (id, grant_id, founder_user_id, startup_id, statement, document_id, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'Submitted', ?)
  `).run(id, grant.id, req.user.id, startup?.id || null, statement.trim(), documentId || null, now);

  await createNotificationAndEmail({
    userId: req.user.id,
    recipientEmail: req.user.email,
    type: 'grant_application',
    title: `Grant Application Submitted: ${grant.title}`,
    body: `Your application for ${grant.title} (${grant.provider}) has been recorded with status Submitted.`,
  });

  res.status(201).json({ id, status: 'Submitted' });
});

app.post('/api/founder/assignments/:id/submit', requireAuth, requireRole('founder'), async (req, res) => {
  const asg = db
    .prepare('SELECT * FROM assignments WHERE id = ? AND founder_user_id = ?')
    .get(req.params.id, req.user.id);
  if (!asg) return res.status(404).json({ error: 'Assignment not found.' });

  const { submissionNotes, submissionDocId } = req.body || {};
  if (!submissionNotes?.trim() && !submissionDocId) {
    return res.status(400).json({ error: 'Provide submission notes or attach a document.' });
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE assignments SET submission_notes = ?, submission_doc_id = ?, status = 'Submitted', updated_at = ?
    WHERE id = ? AND founder_user_id = ?
  `).run(submissionNotes?.trim() || '', submissionDocId || null, now, asg.id, req.user.id);

  const investor = db.prepare('SELECT * FROM users WHERE id = ?').get(asg.investor_user_id);
  if (investor) {
    await createNotificationAndEmail({
      userId: investor.id,
      recipientEmail: investor.email,
      type: 'assignment_submitted',
      title: `Assignment Submitted: ${asg.title}`,
      body: `${req.user.full_name} submitted work for assignment "${asg.title}".`,
    });
  }

  res.json({ ok: true, status: 'Submitted' });
});

app.patch('/api/founder/meetings/:id', requireAuth, requireRole('founder'), (req, res) => {
  const mtg = db
    .prepare('SELECT * FROM meetings WHERE id = ? AND founder_user_id = ?')
    .get(req.params.id, req.user.id);
  if (!mtg) return res.status(404).json({ error: 'Meeting not found.' });

  const { status, rescheduleNote } = req.body || {};
  if (!['Accepted', 'Reschedule Requested'].includes(status)) {
    return res.status(400).json({ error: 'Invalid founder meeting response.' });
  }

  db.prepare('UPDATE meetings SET status = ?, reschedule_note = ? WHERE id = ?').run(
    status,
    rescheduleNote?.trim() || null,
    mtg.id
  );
  res.json({ ok: true, status });
});

app.patch('/api/founder/offers/:id', requireAuth, requireRole('founder'), async (req, res) => {
  const offer = db
    .prepare("SELECT * FROM investment_offers WHERE id = ? AND founder_user_id = ? AND status != 'Draft'")
    .get(req.params.id, req.user.id);
  if (!offer) return res.status(404).json({ error: 'Offer not found.' });

  const { action, responseNote } = req.body || {};
  const mapStatus = {
    accept: 'Accepted',
    decline: 'Declined',
    clarify: offer.status,
  };
  if (!mapStatus[action]) {
    return res.status(400).json({ error: 'Invalid offer action.' });
  }

  const nextStatus = mapStatus[action];
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE investment_offers SET status = ?, founder_response_note = ?, updated_at = ?
    WHERE id = ?
  `).run(nextStatus, responseNote?.trim() || offer.founder_response_note || null, now, offer.id);

  if (offer.application_id && (action === 'accept' || action === 'decline')) {
    db.prepare('UPDATE startup_applications SET status = ?, updated_at = ? WHERE id = ?').run(
      action === 'accept' ? 'Accepted' : 'Rejected',
      now,
      offer.application_id
    );
  }

  const investor = db.prepare('SELECT * FROM users WHERE id = ?').get(offer.investor_user_id);
  if (investor) {
    await createNotificationAndEmail({
      userId: investor.id,
      recipientEmail: investor.email,
      type: 'offer_response',
      title: `Offer Update (${action.toUpperCase()}): ${offer.proposed_amount}`,
      body: `Founder ${req.user.full_name} responded (${action}) to your offer proposal.\nNote: ${
        responseNote || 'None'
      }`,
    });
  }

  res.json({ ok: true, status: nextStatus });
});

// ------------------------------------------------------------------
// INVESTOR WORKSPACE ENDPOINTS (RBAC: INVESTOR ONLY)
// ------------------------------------------------------------------
app.get('/api/investor/workspace', requireAuth, requireRole('investor'), (req, res) => {
  const profile = db
    .prepare('SELECT * FROM investor_profiles WHERE user_id = ?')
    .get(req.user.id);

  const applications = db
    .prepare(`
      SELECT a.*,
             sp.name AS startup_name, sp.industry AS startup_industry, sp.headquarters AS startup_hq,
             sp.state_name AS startup_state, sp.funding_stage AS startup_stage, sp.description AS startup_description,
             sp.website AS startup_website, sp.funding_requirements AS startup_funding_req,
             sp.pitch_deck_doc_id AS startup_pitch_deck_id, sp.financial_doc_id AS startup_financial_doc_id,
             u.full_name AS founder_name, u.email AS founder_email
      FROM startup_applications a
      JOIN startup_profiles sp ON sp.id = a.startup_id
      JOIN users u ON u.id = a.founder_user_id
      WHERE a.investor_user_id = ?
      ORDER BY a.updated_at DESC
    `)
    .all(req.user.id)
    .map((appRow) => ({
      ...appRow,
      tags: db
        .prepare('SELECT id, tag, source, approved FROM tags WHERE application_id = ? OR startup_id = ?')
        .all(appRow.id, appRow.startup_id),
    }));

  const shortlists = db
    .prepare('SELECT * FROM shortlists WHERE investor_user_id = ? ORDER BY created_at DESC')
    .all(req.user.id)
    .map((sl) => {
      const items = db
        .prepare(`
          SELECT si.private_notes, si.added_at, sp.*
          FROM shortlist_items si
          JOIN startup_profiles sp ON sp.id = si.startup_id
          WHERE si.shortlist_id = ?
          ORDER BY si.added_at DESC
        `)
        .all(sl.id)
        .map((row) => ({
          ...formatStartupRow(row),
          privateNotes: row.private_notes,
          addedAt: row.added_at,
        }));
      return { ...sl, items };
    });

  const offers = db
    .prepare(`
      SELECT o.*, sp.name AS startup_name, u.full_name AS founder_name, u.email AS founder_email
      FROM investment_offers o
      JOIN startup_profiles sp ON sp.id = o.startup_id
      JOIN users u ON u.id = o.founder_user_id
      WHERE o.investor_user_id = ?
      ORDER BY o.updated_at DESC
    `)
    .all(req.user.id);

  const assignments = db
    .prepare(`
      SELECT asg.*, sp.name AS startup_name, u.full_name AS founder_name
      FROM assignments asg
      JOIN startup_profiles sp ON sp.id = asg.startup_id
      JOIN users u ON u.id = asg.founder_user_id
      WHERE asg.investor_user_id = ?
      ORDER BY asg.due_date ASC
    `)
    .all(req.user.id);

  const meetings = db
    .prepare(`
      SELECT m.*, sp.name AS startup_name, u.full_name AS founder_name
      FROM meetings m
      LEFT JOIN startup_profiles sp ON sp.id = m.startup_id
      LEFT JOIN users u ON u.id = m.founder_user_id
      WHERE m.investor_user_id = ?
      ORDER BY m.scheduled_at ASC
    `)
    .all(req.user.id);

  const aiReports = db
    .prepare('SELECT * FROM ai_analysis_reports WHERE user_id = ? ORDER BY created_at DESC LIMIT 15')
    .all(req.user.id)
    .map((r) => ({ ...r, structured: JSON.parse(r.structured_json || '{}') }));

  const notifications = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30')
    .all(req.user.id);

  res.json({
    profile: profile
      ? {
          ...profile,
          preferredIndustries: JSON.parse(profile.preferred_industries_json || '[]'),
          investmentStages: JSON.parse(profile.investment_stages_json || '[]'),
        }
      : null,
    applications,
    shortlists,
    offers,
    assignments,
    meetings,
    aiReports,
    notifications,
    emailConfig: getEmailProviderConfig(),
    aiConfig: getAiProviderStatus(),
  });
});

app.patch('/api/investor/applications/:id', requireAuth, requireRole('investor'), async (req, res) => {
  const appRow = db
    .prepare('SELECT * FROM startup_applications WHERE id = ? AND investor_user_id = ?')
    .get(req.params.id, req.user.id);
  if (!appRow) return res.status(404).json({ error: 'Application not found.' });

  const { status, decisionReason, internalNotes } = req.body || {};
  const validStatuses = [
    'Received',
    'Under Review',
    'Shortlisted',
    'Meeting Scheduled',
    'Due Diligence',
    'Offer Sent',
    'Accepted',
    'Rejected',
  ];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid application status.' });
  }
  if ((status === 'Accepted' || status === 'Rejected') && !decisionReason?.trim()) {
    return res.status(400).json({ error: 'Please provide a recorded reason when accepting or rejecting.' });
  }

  const nextStatus = status || appRow.status;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE startup_applications
    SET status = ?, decision_reason = COALESCE(?, decision_reason),
        internal_notes = COALESCE(?, internal_notes), updated_at = ?
    WHERE id = ? AND investor_user_id = ?
  `).run(
    nextStatus,
    decisionReason !== undefined ? decisionReason.trim() : null,
    internalNotes !== undefined ? internalNotes.trim() : null,
    now,
    appRow.id,
    req.user.id
  );

  if (status && status !== appRow.status) {
    const founder = db.prepare('SELECT * FROM users WHERE id = ?').get(appRow.founder_user_id);
    const startup = db.prepare('SELECT name FROM startup_profiles WHERE id = ?').get(appRow.startup_id);
    if (founder) {
      await createNotificationAndEmail({
        userId: founder.id,
        recipientEmail: founder.email,
        type: 'application_status',
        title: `Application Status Updated: ${startup?.name || 'Startup'} -> ${nextStatus}`,
        body: `Your application status was updated to "${nextStatus}" by ${req.user.full_name}.${
          decisionReason ? `\n\nNotes: ${decisionReason}` : ''
        }`,
      });
    }
  }

  res.json({ ok: true, status: nextStatus });
});

// Shortlist Management
app.post('/api/investor/shortlists', requireAuth, requireRole('investor'), (req, res) => {
  const { name } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'Shortlist name required.' });
  const id = `sl-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  db.prepare('INSERT INTO shortlists (id, investor_user_id, name, created_at) VALUES (?, ?, ?, ?)').run(
    id,
    req.user.id,
    name.trim(),
    now
  );
  res.status(201).json({ id, name: name.trim(), items: [] });
});

app.post('/api/investor/shortlists/:id/items', requireAuth, requireRole('investor'), (req, res) => {
  const sl = db
    .prepare('SELECT * FROM shortlists WHERE id = ? AND investor_user_id = ?')
    .get(req.params.id, req.user.id);
  if (!sl) return res.status(404).json({ error: 'Shortlist not found.' });

  const { startupId, startupIds, privateNotes = '' } = req.body || {};
  const idsToAdd = Array.isArray(startupIds) ? startupIds : startupId ? [startupId] : [];
  if (idsToAdd.length === 0) return res.status(400).json({ error: 'No startupId provided.' });

  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO shortlist_items (shortlist_id, startup_id, private_notes, added_at)
    VALUES (?, ?, ?, ?)
  `);
  for (const sid of idsToAdd) {
    stmt.run(sl.id, sid, privateNotes, now);
  }
  res.status(201).json({ ok: true });
});

app.patch('/api/investor/shortlists/:id/items/:startupId', requireAuth, requireRole('investor'), (req, res) => {
  const sl = db
    .prepare('SELECT * FROM shortlists WHERE id = ? AND investor_user_id = ?')
    .get(req.params.id, req.user.id);
  if (!sl) return res.status(404).json({ error: 'Shortlist not found.' });

  db.prepare('UPDATE shortlist_items SET private_notes = ? WHERE shortlist_id = ? AND startup_id = ?').run(
    req.body?.privateNotes || '',
    sl.id,
    req.params.startupId
  );
  res.json({ ok: true });
});

app.delete('/api/investor/shortlists/:id/items/:startupId', requireAuth, requireRole('investor'), (req, res) => {
  const sl = db
    .prepare('SELECT * FROM shortlists WHERE id = ? AND investor_user_id = ?')
    .get(req.params.id, req.user.id);
  if (!sl) return res.status(404).json({ error: 'Shortlist not found.' });

  db.prepare('DELETE FROM shortlist_items WHERE shortlist_id = ? AND startup_id = ?').run(
    sl.id,
    req.params.startupId
  );
  res.json({ ok: true });
});

// Investment Offer Letter Creation, PDF & Real Email Sending
app.post('/api/investor/offers', requireAuth, requireRole('investor'), async (req, res) => {
  const {
    applicationId,
    proposedAmount,
    termsAndConditions,
    additionalConditions,
    attachmentDocId,
    offerDate,
    expiryDate,
    signatureName,
    confirmSend,
  } = req.body || {};

  if (!applicationId || !proposedAmount?.trim() || !termsAndConditions?.trim() || !expiryDate || !signatureName?.trim()) {
    return res.status(400).json({
      error: 'Application, proposed amount, terms & conditions, expiry date, and authorized signature are required.',
    });
  }

  const appRow = db
    .prepare(`
      SELECT a.*, sp.name AS startup_name, sp.industry AS startup_industry, sp.headquarters AS startup_hq,
             u.full_name AS founder_name, u.email AS founder_email
      FROM startup_applications a
      JOIN startup_profiles sp ON sp.id = a.startup_id
      JOIN users u ON u.id = a.founder_user_id
      WHERE a.id = ? AND a.investor_user_id = ?
    `)
    .get(applicationId, req.user.id);

  if (!appRow) return res.status(404).json({ error: 'Application not found in your workspace.' });

  const investorProfile = db
    .prepare('SELECT organization FROM investor_profiles WHERE user_id = ?')
    .get(req.user.id);

  const id = `off-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const effectiveOfferDate = offerDate || now.slice(0, 10);

  const offerRecord = {
    id,
    application_id: appRow.id,
    startup_id: appRow.startup_id,
    investor_user_id: req.user.id,
    founder_user_id: appRow.founder_user_id,
    proposed_amount: proposedAmount.trim(),
    terms_and_conditions: termsAndConditions.trim(),
    additional_conditions: additionalConditions?.trim() || '',
    attachment_doc_id: attachmentDocId || null,
    offer_date: effectiveOfferDate,
    expiry_date: expiryDate,
    signature_name: signatureName.trim(),
    status: 'Draft',
    investor_name: req.user.full_name,
    investor_email: req.user.email,
    investor_org: investorProfile?.organization || '',
    startup_name: appRow.startup_name,
    startup_industry: appRow.startup_industry,
    startup_hq: appRow.startup_hq,
    founder_name: appRow.founder_name,
    founder_email: appRow.founder_email,
  };

  let emailResult = null;
  if (confirmSend) {
    const pdfBuffer = await generateOfferPdfBuffer(offerRecord);
    emailResult = await sendTransactionalEmail({
      to: appRow.founder_email,
      subject: `[STUDYLF] Investment Offer Proposal for ${appRow.startup_name}`,
      text: `Dear ${appRow.founder_name},\n\n${req.user.full_name}${
        investorProfile?.organization ? ` (${investorProfile.organization})` : ''
      } has issued a non-binding Investment Offer Proposal for ${
        appRow.startup_name
      }.\n\nProposed Amount: ${proposedAmount.trim()}\nOffer Expiry: ${expiryDate}\n\nPlease review the attached PDF and respond inside your STUDYLF Founder Workspace.`,
      attachments: [{ filename: `STUDYLF-Offer-${appRow.startup_name.replace(/\s+/g, '-')}.pdf`, content: pdfBuffer }],
    });

    if (emailResult.sent) {
      offerRecord.status = 'Sent';
      db.prepare("UPDATE startup_applications SET status = 'Offer Sent', updated_at = ? WHERE id = ?").run(
        now,
        appRow.id
      );
      db.prepare(`
        INSERT INTO notifications (id, user_id, type, title, body, email_status, email_detail, is_read, created_at)
        VALUES (?, ?, 'offer_sent', ?, ?, 'sent', ?, 0, ?)
      `).run(
        `ntf-${crypto.randomUUID()}`,
        appRow.founder_user_id,
        `Investment Offer Proposal Received: ${proposedAmount.trim()}`,
        `${req.user.full_name} sent an investment offer proposal for ${appRow.startup_name}.`,
        emailResult.messageId || null,
        now
      );
    }
  }

  db.prepare(`
    INSERT INTO investment_offers (
      id, application_id, startup_id, investor_user_id, founder_user_id,
      proposed_amount, terms_and_conditions, additional_conditions, attachment_doc_id,
      offer_date, expiry_date, signature_name, status, email_provider_message_id,
      email_error, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    appRow.id,
    appRow.startup_id,
    req.user.id,
    appRow.founder_user_id,
    offerRecord.proposed_amount,
    offerRecord.terms_and_conditions,
    offerRecord.additional_conditions,
    offerRecord.attachment_doc_id,
    offerRecord.offer_date,
    offerRecord.expiry_date,
    offerRecord.signature_name,
    offerRecord.status,
    emailResult?.messageId || null,
    emailResult?.sent ? null : emailResult?.error || null,
    now,
    now
  );

  res.status(201).json({
    offer: { ...offerRecord, email_error: emailResult?.error || null },
    emailResult,
  });
});

app.get('/api/offers/:id/pdf', requireAuth, async (req, res) => {
  const offer = db
    .prepare(`
      SELECT o.*,
             sp.name AS startup_name, sp.industry AS startup_industry, sp.headquarters AS startup_hq,
             iu.full_name AS investor_name, iu.email AS investor_email, ip.organization AS investor_org,
             fu.full_name AS founder_name, fu.email AS founder_email
      FROM investment_offers o
      JOIN startup_profiles sp ON sp.id = o.startup_id
      JOIN users iu ON iu.id = o.investor_user_id
      LEFT JOIN investor_profiles ip ON ip.user_id = o.investor_user_id
      JOIN users fu ON fu.id = o.founder_user_id
      WHERE o.id = ?
    `)
    .get(req.params.id);

  if (!offer) return res.status(404).json({ error: 'Offer not found.' });
  if (offer.investor_user_id !== req.user.id && offer.founder_user_id !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized to download this offer letter.' });
  }

  const pdfBuffer = await generateOfferPdfBuffer(offer);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="STUDYLF-Offer-${offer.startup_name.replace(/\s+/g, '-')}.pdf"`
  );
  res.send(pdfBuffer);
});

// Assignments
app.post('/api/investor/assignments', requireAuth, requireRole('investor'), async (req, res) => {
  const { applicationId, title, description, dueDate, attachmentDocId } = req.body || {};
  if (!applicationId || !title?.trim() || !description?.trim() || !dueDate) {
    return res.status(400).json({ error: 'Application, title, description, and due date are required.' });
  }
  const appRow = db
    .prepare('SELECT * FROM startup_applications WHERE id = ? AND investor_user_id = ?')
    .get(applicationId, req.user.id);
  if (!appRow) return res.status(404).json({ error: 'Application not found.' });

  const id = `asg-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO assignments (
      id, application_id, startup_id, investor_user_id, founder_user_id,
      title, description, due_date, attachment_doc_id, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Assigned', ?, ?)
  `).run(
    id,
    appRow.id,
    appRow.startup_id,
    req.user.id,
    appRow.founder_user_id,
    title.trim(),
    description.trim(),
    dueDate,
    attachmentDocId || null,
    now,
    now
  );

  const founder = db.prepare('SELECT * FROM users WHERE id = ?').get(appRow.founder_user_id);
  if (founder) {
    await createNotificationAndEmail({
      userId: founder.id,
      recipientEmail: founder.email,
      type: 'assignment_created',
      title: `New Diligence Assignment: ${title.trim()}`,
      body: `${req.user.full_name} assigned a task due ${dueDate}:\n\n${description.trim()}`,
    });
  }

  res.status(201).json({ id, status: 'Assigned' });
});

app.patch('/api/investor/assignments/:id', requireAuth, requireRole('investor'), (req, res) => {
  const asg = db
    .prepare('SELECT * FROM assignments WHERE id = ? AND investor_user_id = ?')
    .get(req.params.id, req.user.id);
  if (!asg) return res.status(404).json({ error: 'Assignment not found.' });

  const { status, reviewComments } = req.body || {};
  if (status && !['Assigned', 'Submitted', 'Reviewed', 'Completed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid assignment status.' });
  }

  db.prepare(`
    UPDATE assignments SET status = COALESCE(?, status), review_comments = COALESCE(?, review_comments), updated_at = ?
    WHERE id = ?
  `).run(status || null, reviewComments?.trim() || null, new Date().toISOString(), asg.id);

  res.json({ ok: true });
});

// Meetings
app.post('/api/investor/meetings', requireAuth, requireRole('investor'), async (req, res) => {
  const { applicationId, title, description, scheduledAt, meetingLink } = req.body || {};
  if (!applicationId || !title?.trim() || !scheduledAt) {
    return res.status(400).json({ error: 'Application, title, and date/time are required.' });
  }
  const appRow = db
    .prepare('SELECT * FROM startup_applications WHERE id = ? AND investor_user_id = ?')
    .get(applicationId, req.user.id);
  if (!appRow) return res.status(404).json({ error: 'Application not found.' });

  const id = `mtg-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO meetings (
      id, application_id, startup_id, investor_user_id, founder_user_id,
      title, description, scheduled_at, meeting_link, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled', ?)
  `).run(
    id,
    appRow.id,
    appRow.startup_id,
    req.user.id,
    appRow.founder_user_id,
    title.trim(),
    description?.trim() || '',
    scheduledAt,
    meetingLink?.trim() || `https://meet.jit.si/studylf-${id.slice(0, 10)}`,
    now
  );

  db.prepare("UPDATE startup_applications SET status = 'Meeting Scheduled', updated_at = ? WHERE id = ? AND status IN ('Received', 'Under Review', 'Shortlisted')").run(
    now,
    appRow.id
  );

  const founder = db.prepare('SELECT * FROM users WHERE id = ?').get(appRow.founder_user_id);
  if (founder) {
    await createNotificationAndEmail({
      userId: founder.id,
      recipientEmail: founder.email,
      type: 'meeting_scheduled',
      title: `Investor Meeting Scheduled: ${title.trim()}`,
      body: `${req.user.full_name} scheduled a meeting for ${scheduledAt}.\nLink: ${meetingLink || 'Available in workspace'}`,
    });
  }

  res.status(201).json({ id, status: 'Scheduled' });
});

app.patch('/api/investor/meetings/:id', requireAuth, requireRole('investor'), (req, res) => {
  const mtg = db
    .prepare('SELECT * FROM meetings WHERE id = ? AND investor_user_id = ?')
    .get(req.params.id, req.user.id);
  if (!mtg) return res.status(404).json({ error: 'Meeting not found.' });

  const { status, scheduledAt } = req.body || {};
  db.prepare(`
    UPDATE meetings SET status = COALESCE(?, status), scheduled_at = COALESCE(?, scheduled_at)
    WHERE id = ?
  `).run(status || null, scheduledAt || null, mtg.id);

  res.json({ ok: true });
});

// ------------------------------------------------------------------
// TAGS & STUDYLF AI ASSISTANT
// ------------------------------------------------------------------
app.post('/api/tags', requireAuth, (req, res) => {
  const { startupId, applicationId, tag, source = 'manual', approved = 1 } = req.body || {};
  if (!tag?.trim() || (!startupId && !applicationId)) {
    return res.status(400).json({ error: 'Tag and target startup/application are required.' });
  }
  const id = `tag-${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO tags (id, startup_id, application_id, tag, source, approved, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, startupId || null, applicationId || null, tag.trim(), source, approved ? 1 : 0, new Date().toISOString());

  res.status(201).json({ id, tag: tag.trim(), source, approved: Boolean(approved) });
});

app.patch('/api/tags/:id', requireAuth, (req, res) => {
  const { tag, approved } = req.body || {};
  db.prepare('UPDATE tags SET tag = COALESCE(?, tag), approved = COALESCE(?, approved) WHERE id = ?').run(
    tag?.trim() || null,
    approved !== undefined ? (approved ? 1 : 0) : null,
    req.params.id
  );
  res.json({ ok: true });
});

app.delete('/api/tags/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM tags WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.post('/api/ai/assist', requireAuth, async (req, res) => {
  try {
    const { taskType = 'chat', prompt = '', startupId = null, applicationId = null } = req.body || {};
    const result = await executeStudylfAi({
      user: req.user,
      taskType,
      prompt,
      startupId,
      applicationId,
    });

    const reportId = `air-${crypto.randomUUID()}`;
    db.prepare(`
      INSERT INTO ai_analysis_reports (id, user_id, startup_id, application_id, report_type, ai_mode, summary, structured_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      reportId,
      req.user.id,
      startupId,
      applicationId,
      taskType,
      result.aiMode || 'database_heuristic_fallback',
      result.summary || '',
      JSON.stringify(result),
      new Date().toISOString()
    );

    res.json({ reportId, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message || 'AI analysis failed' });
  }
});

app.patch('/api/notifications/:id/read', requireAuth, (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(
    req.params.id,
    req.user.id
  );
  res.json({ ok: true });
});

// Error handler for Multer & unexpected failures
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ error: err.message || 'Request failed' });
  }
  next();
});

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`STUDYLF API running on http://localhost:${PORT}`);
});
