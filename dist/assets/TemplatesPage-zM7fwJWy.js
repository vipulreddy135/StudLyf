import{j as e}from"./vendor-motion-C4ToPUul.js";import{r as s}from"./vendor-react-JiLO8Cl5.js";import{S as w,X as b,a0 as C,ab as f,ac as y,ad as v}from"./vendor-icons-BeWMl1US.js";const D=["All","Fundraising","Product & Discovery","Team & Legal","Growth"],j=[{id:"seed-pitch-deck-outline",title:"Seed Pitch Deck Outline (12 Slides)",category:"Fundraising",format:"Markdown / Text",summary:"Slide-by-slide narrative structure covering problem, solution, market sizing, traction, business model, and ask.",content:`# Seed Pitch Deck Outline (12 Slides)

1. Title & One-Line Positioning
   - Startup name, tagline, city hub, founder contact

2. Problem
   - Who experiences this pain, how often, and why current alternatives fail

3. Solution & Product
   - Core workflow, product screenshots, and 10x improvement

4. Why Now
   - Regulatory, technology, or market shift enabling this today

5. Market Opportunity (TAM / SAM / SOM)
   - Bottom-up Indian & global addressable market math

6. Business Model & Pricing
   - Who pays, pricing tiers, unit economics, gross margin

7. Traction & Validation
   - Revenue, active users, pilot commitments, retention cohorts

8. Go-To-Market Strategy
   - Repeatable acquisition channels and sales cycle

9. Competitive Landscape
   - Direct/indirect alternatives and your defensible wedge

10. Founding Team
    - Relevant domain experience and why this team wins

11. Financial Plan & 18-Month Milestones
    - Key hires, product milestones, and burn runway

12. The Ask
    - Target round size, instrument, and exact use of funds`},{id:"investor-data-room-checklist",title:"Investor Data Room Checklist",category:"Fundraising",format:"Checklist",summary:"Essential corporate, financial, IP, and compliance documents angel investors and VCs request during diligence.",content:`# Investor Data Room Checklist

## 1. Corporate & Incorporation
- Certificate of Incorporation (COI) & Memorandum/Articles of Association (MOA/AOA)
- DPIIT Startup India Recognition Certificate (if registered)
- PAN, TAN, and GST registration details

## 2. Cap Table & Governance
- Current fully diluted cap table (founders, ESOP pool, angels, SAFEs/CCD/CCPS)
- Executed SHA / SSA / SAFE / Convertible Note agreements
- Board & shareholder resolutions

## 3. Financials & Metrics
- Historical P&L, balance sheet, and cash flow (audited or CA-certified)
- 18–24 month financial projection & burn-rate model
- Monthly cohort retention, CAC, LTV, and unit-economics sheet

## 4. Product, IP & Customer Proof
- Pitch deck (latest PDF) & product demo link
- Trademark, patent filings, or IP assignment agreements from founders/contractors
- Key customer contracts, LOIs, or pilot agreements`},{id:"customer-discovery-interview-guide",title:"Customer Discovery Interview Guide",category:"Product & Discovery",format:"Interview Script",summary:"Non-leading questions to validate real customer pain, current workarounds, and willingness to pay.",content:`# Customer Discovery Interview Guide

## Rules for the Interview
- Ask about past behaviour, not hypothetical future promises.
- Listen 80% of the time; avoid pitching your product until the end.

## Core Questions
1. Walk me through the last time you had to deal with [problem area].
2. What was the hardest or most time-consuming part of that process?
3. What tools or workarounds are you using right now to solve it?
4. Roughly how much time or money does this issue cost your team each month?
5. Have you tried looking for a better solution? What stopped you from switching?
6. If a tool solved [specific pain] reliably, who else in your organization would need to approve it?`},{id:"one-page-executive-summary",title:"One-Page Startup Executive Summary",category:"Fundraising",format:"Brief Template",summary:"Concise 1-page memo for warm investor introductions, grant applications, and incubator cohorts.",content:`# [Startup Name] — Executive Summary

**Location:** [City, State] | **Sector:** [Sector] | **Stage:** [Pre-Seed / Seed]
**Website:** [URL] | **Contact:** [Founder Name, Email]

## Problem
[2–3 sentences describing the specific customer pain and why existing solutions fall short.]

## Solution
[2–3 sentences explaining your product and measurable value proposition.]

## Traction & Milestones
- [Metric 1: e.g., active pilots / users / revenue]
- [Metric 2: e.g., retention or partner LOIs]

## Market & Business Model
[Bottom-up target market and how you price and capture revenue.]

## Founding Team
- [Founder 1 — Role, relevant background]
- [Founder 2 — Role, relevant background]

## Current Ask
[Raising ₹X / seeking pilot partners or incubator support for 12–18 month milestones.]`},{id:"founder-equity-vesting-worksheet",title:"Co-Founder Equity & Vesting Worksheet",category:"Team & Legal",format:"Framework",summary:"Structured discussion guide for co-founder roles, 4-year vesting with 1-year cliff, and IP assignment.",content:`# Co-Founder Equity & Vesting Worksheet

## 1. Role & Commitment Alignment
- Full-time start date for each co-founder
- Primary ownership areas (Product/Tech, GTM/Sales, Operations/Finance)

## 2. Standard Vesting Terms to Discuss with Counsel
- Vesting schedule: 4 years total
- Cliff: 1-year cliff (25% vests after 12 months, remaining monthly/quarterly)
- Reverse vesting on founder shares if a co-founder departs early

## 3. IP & Governance Essentials
- Written IP assignment from all founders and early contractors to the company
- Decision-making tie-breaker and deadlock resolution rules`},{id:"gtm-launch-plan-template",title:"90-Day Go-To-Market Launch Plan",category:"Growth",format:"Playbook",summary:"Focused 90-day execution plan covering ICP definition, distribution channels, and weekly feedback loops.",content:`# 90-Day Go-To-Market Launch Plan

## Days 1–30: Narrow ICP & Messaging
- Define your Ideal Customer Profile (industry, team size, buyer role)
- Ship landing page + clear onboarding flow for first 20 design partners

## Days 31–60: Repeatable Acquisition Experiments
- Test 2 primary channels (e.g., outbound founder-led sales, ecosystem partnerships, content)
- Measure reply rate, demo-to-activation conversion, and onboarding time

## Days 61–90: Retention & Referral Loop
- Conduct structured check-ins with active users at Day 7 and Day 30
- Document case studies and refine pricing based on realized customer value`}];function F(){const[n,m]=s.useState("All"),[i,c]=s.useState(""),[o,d]=s.useState(null),[u,h]=s.useState(""),p=s.useMemo(()=>{const t=i.trim().toLowerCase();return j.filter(r=>{const l=n==="All"||r.category===n,a=!t||r.title.toLowerCase().includes(t)||r.summary.toLowerCase().includes(t)||r.category.toLowerCase().includes(t);return l&&a})},[n,i]),x=async t=>{try{await navigator.clipboard.writeText(t.content),h(t.id),window.setTimeout(()=>h(""),1800)}catch{}},g=t=>{const r=new Blob([t.content],{type:"text/markdown;charset=utf-8"}),l=URL.createObjectURL(r),a=document.createElement("a");a.href=l,a.download=`${t.id}.md`,document.body.appendChild(a),a.click(),a.remove(),URL.revokeObjectURL(l)};return e.jsxs("section",{className:"min-h-[82vh] border-b border-[var(--border)] bg-[var(--bg)] pt-24 pb-20 text-[var(--text)] sm:pt-30 sm:pb-24",children:[e.jsxs("div",{className:"studylf-container",children:[e.jsxs("div",{className:"flex flex-col gap-6 border-b border-[var(--border)] pb-8 lg:flex-row lg:items-end lg:justify-between",children:[e.jsxs("div",{className:"max-w-2xl",children:[e.jsx("span",{className:"studylf-eyebrow",children:"Founder Templates"}),e.jsx("h1",{className:"mt-3 font-serif text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] tracking-[-0.02em] text-[#11162B]",children:"Practical Startup Templates & Frameworks."}),e.jsx("p",{className:"mt-3 text-base leading-relaxed text-[#4E5258]",children:"Copy or download structured templates for pitch decks, investor data rooms, customer discovery, equity planning, and go-to-market execution."})]}),e.jsxs("div",{className:"relative w-full max-w-sm shrink-0",children:[e.jsx(w,{className:"pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]","aria-hidden":"true"}),e.jsx("input",{type:"search",value:i,onChange:t=>c(t.target.value),placeholder:"Search templates...","aria-label":"Search startup templates",className:"h-11 w-full rounded-full border border-[#DCDCD4] bg-white pr-9 pl-10 text-sm text-[#11162B] placeholder:text-[#6B7280] focus:border-[#3B49DF] focus:outline-none"}),i&&e.jsx("button",{type:"button",onClick:()=>c(""),"aria-label":"Clear template search",className:"absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[#6B7280] hover:text-[#11162B]",children:e.jsx(b,{className:"h-3.5 w-3.5"})})]})]}),e.jsx("div",{className:"mt-7 flex flex-wrap gap-2",role:"tablist","aria-label":"Template categories",children:D.map(t=>{const r=n===t;return e.jsx("button",{type:"button",role:"tab","aria-selected":r,onClick:()=>m(t),className:`min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-semibold transition ${r?"border-[#3B49DF] bg-[#3B49DF] text-white":"border-[#DCDCD4] bg-white text-[#374151] hover:border-[#3B49DF] hover:text-[#3B49DF]"}`,children:t},t)})}),p.length===0?e.jsxs("div",{className:"mt-8 rounded-2xl border border-[#DCDCD4] bg-white p-10 text-center",children:[e.jsx("p",{className:"font-serif text-2xl text-[#11162B]",children:"No matching templates"}),e.jsx("p",{className:"mt-1.5 text-sm text-[#4E5258]",children:"Try resetting your search or selecting All categories."}),e.jsx("button",{type:"button",onClick:()=>{m("All"),c("")},className:"mt-4 rounded-full bg-[#11162B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3B49DF]",children:"Reset Filters"})]}):e.jsx("div",{className:"mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3",children:p.map(t=>{const r=u===t.id;return e.jsxs("div",{className:"flex flex-col justify-between rounded-2xl border border-[#DCDCD4] bg-white p-6 shadow-xs transition hover:border-[#3B49DF]/45",children:[e.jsxs("div",{children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"rounded-full bg-[#EEF2FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-wider text-[#2F3CC8] uppercase",children:t.category}),e.jsx("span",{className:"font-mono text-[10.5px] text-[#6B7280]",children:t.format})]}),e.jsx("h2",{className:"mt-3 font-serif text-2xl leading-snug text-[#11162B]",children:t.title}),e.jsx("p",{className:"mt-2 text-sm leading-relaxed text-[#4E5258]",children:t.summary})]}),e.jsxs("div",{className:"mt-6 flex flex-wrap items-center gap-2 border-t border-[#ECECE6] pt-4",children:[e.jsxs("button",{type:"button",onClick:()=>d(t),className:"inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#11162B] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#3B49DF]",children:[e.jsx(C,{className:"h-3.5 w-3.5","aria-hidden":"true"}),e.jsx("span",{children:"Preview"})]}),e.jsxs("button",{type:"button",onClick:()=>x(t),className:"inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD4] bg-white px-3 py-2 text-xs font-semibold text-[#11162B] transition hover:border-[#3B49DF] hover:text-[#3B49DF]",children:[r?e.jsx(f,{className:"h-3.5 w-3.5 text-emerald-600","aria-hidden":"true"}):e.jsx(y,{className:"h-3.5 w-3.5","aria-hidden":"true"}),e.jsx("span",{children:r?"Copied":"Copy"})]}),e.jsx("button",{type:"button",onClick:()=>g(t),"aria-label":`Download ${t.title}`,className:"inline-flex items-center justify-center rounded-lg border border-[#DCDCD4] bg-white p-2 text-[#11162B] transition hover:border-[#3B49DF] hover:text-[#3B49DF]",children:e.jsx(v,{className:"h-3.5 w-3.5","aria-hidden":"true"})})]})]},t.id)})})]}),o&&e.jsx("div",{role:"dialog","aria-modal":"true","aria-label":o.title,onClick:()=>d(null),className:"fixed inset-0 z-50 flex items-center justify-center bg-[#0E1012]/60 p-4 backdrop-blur-xs",children:e.jsxs("div",{onClick:t=>t.stopPropagation(),className:"flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#DCDCD4] bg-white shadow-2xl",children:[e.jsxs("div",{className:"flex items-start justify-between gap-4 border-b border-[#ECECE6] px-6 py-4",children:[e.jsxs("div",{children:[e.jsxs("span",{className:"font-mono text-[10.5px] font-semibold tracking-wider text-[#2F3CC8] uppercase",children:[o.category," · ",o.format]}),e.jsx("h2",{className:"mt-1 font-serif text-2xl text-[#11162B]",children:o.title})]}),e.jsx("button",{type:"button",onClick:()=>d(null),"aria-label":"Close template preview",className:"rounded-full border border-[#DCDCD4] p-1.5 text-[#4E5258] hover:text-[#11162B]",children:e.jsx(b,{className:"h-4 w-4"})})]}),e.jsx("pre",{className:"flex-1 overflow-y-auto bg-[#FCFCFA] p-6 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#1F2937]",children:o.content}),e.jsxs("div",{className:"flex items-center justify-end gap-2.5 border-t border-[#ECECE6] bg-white px-6 py-3.5",children:[e.jsxs("button",{type:"button",onClick:()=>x(o),className:"inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD4] bg-white px-4 py-2 text-xs font-semibold text-[#11162B] hover:border-[#3B49DF]",children:[u===o.id?e.jsx(f,{className:"h-3.5 w-3.5 text-emerald-600","aria-hidden":"true"}):e.jsx(y,{className:"h-3.5 w-3.5","aria-hidden":"true"}),e.jsx("span",{children:u===o.id?"Copied!":"Copy Template"})]}),e.jsxs("button",{type:"button",onClick:()=>g(o),className:"inline-flex items-center gap-1.5 rounded-lg bg-[#11162B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B49DF]",children:[e.jsx(v,{className:"h-3.5 w-3.5","aria-hidden":"true"}),e.jsx("span",{children:"Download .md"})]})]})]})})]})}export{F as TemplatesPage};
