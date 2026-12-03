import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import indiaMap from '@svg-maps/india';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  computePopularityScore,
  FUNDING_STAGES,
  HUB_CORRIDORS,
  projectIndiaCoords,
  STARTUP_CATEGORIES,
  STATE_HUB_METADATA,
} from '../data/ecosystemData';
import { StartupLogo } from './StartupLogo';
import { StartupCard } from './StartupCard';

const VIEWBOX_X = -18;
const VIEWBOX_Y = -14;
const VIEWBOX_W = 648;
const VIEWBOX_H = 724;

function getPathBBox(d) {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+/g) || [];
  let cx = 0,
    cy = 0,
    cmd = 'M',
    i = 0;
  const upd = (x, y) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) {
      cmd = tokens[i++];
      continue;
    }
    if (cmd === 'M' || cmd === 'L') {
      cx = +tokens[i++];
      cy = +tokens[i++];
      upd(cx, cy);
      if (cmd === 'M') cmd = 'L';
    } else if (cmd === 'm' || cmd === 'l') {
      cx += +tokens[i++];
      cy += +tokens[i++];
      upd(cx, cy);
      if (cmd === 'm') cmd = 'l';
    } else if (cmd === 'H') {
      cx = +tokens[i++];
      upd(cx, cy);
    } else if (cmd === 'h') {
      cx += +tokens[i++];
      upd(cx, cy);
    } else if (cmd === 'V') {
      cy = +tokens[i++];
      upd(cx, cy);
    } else if (cmd === 'v') {
      cy += +tokens[i++];
      upd(cx, cy);
    } else if (cmd === 'C') {
      upd(+tokens[i++], +tokens[i++]);
      upd(+tokens[i++], +tokens[i++]);
      cx = +tokens[i++];
      cy = +tokens[i++];
      upd(cx, cy);
    } else if (cmd === 'c') {
      upd(cx + +tokens[i++], cy + +tokens[i++]);
      upd(cx + +tokens[i++], cy + +tokens[i++]);
      cx += +tokens[i++];
      cy += +tokens[i++];
      upd(cx, cy);
    } else if (cmd === 'S' || cmd === 'Q') {
      upd(+tokens[i++], +tokens[i++]);
      cx = +tokens[i++];
      cy = +tokens[i++];
      upd(cx, cy);
    } else if (cmd === 's' || cmd === 'q') {
      upd(cx + +tokens[i++], cy + +tokens[i++]);
      cx += +tokens[i++];
      cy += +tokens[i++];
      upd(cx, cy);
    } else {
      i++;
    }
  }
  return { minX, maxX, minY, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
}

function buildCorridorPath(a, b, idx) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const bend = (idx % 2 === 0 ? 1 : -1) * 0.14;
  return `M ${a.x} ${a.y} Q ${(mx - dy * bend).toFixed(1)} ${(my + dx * bend).toFixed(1)} ${b.x} ${b.y}`;
}

export function InteractiveIndiaMap({
  startups,
  savedIds,
  viewCounts,
  onToggleSave,
  onViewDetails,
  onOpenFounderJoin,
  variant = 'ecosystem', // 'hero' | 'ecosystem'
  externalSelectedStateId = null,
  onExternalStateClear,
}) {
  const shouldReduceMotion = useReducedMotion();
  const svgRef = useRef(null);
  const floatingCardRef = useRef(null);
  const hoverCloseTimer = useRef(null);
  const isPointerOverCard = useRef(false);
  const isPointerOverStateId = useRef(null);

  // Required explicit React state for hovered & selected states
  const [hoveredState, setHoveredState] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [cardCoords, setCardCoords] = useState({ left: 0, top: 0, visible: false });

  // Side-panel / bottom-sheet filters
  const [panelSearch, setPanelSearch] = useState('');
  const [panelCategory, setPanelCategory] = useState('All');
  const [panelStage, setPanelStage] = useState('All Stages');
  const [panelSort, setPanelSort] = useState('popular');

  useEffect(() => {
    if (externalSelectedStateId) {
      setSelectedState(externalSelectedStateId);
      setHoveredState(null);
    }
  }, [externalSelectedStateId]);

  const stateLocations = useMemo(
    () =>
      indiaMap.locations.map((loc) => ({
        ...loc,
        bbox: getPathBBox(loc.path),
      })),
    []
  );

  const stateById = useMemo(() => {
    const map = {};
    for (const loc of stateLocations) map[loc.id] = loc;
    return map;
  }, [stateLocations]);

  // Group startups dynamically by stateId (supporting both static verified dataset and user-added startups)
  const startupsByState = useMemo(() => {
    const grouped = {};
    for (const s of startups) {
      if (!s.stateId) continue;
      if (!grouped[s.stateId]) grouped[s.stateId] = [];
      grouped[s.stateId].push(s);
    }
    for (const stId of Object.keys(grouped)) {
      grouped[stId].sort(
        (a, b) =>
          computePopularityScore(b, savedIds, viewCounts) -
          computePopularityScore(a, savedIds, viewCounts)
      );
    }
    return grouped;
  }, [startups, savedIds, viewCounts]);

  const hubCoords = useMemo(() => {
    const map = {};
    for (const [id, meta] of Object.entries(STATE_HUB_METADATA)) {
      map[id] = projectIndiaCoords(meta.lat, meta.lon);
    }
    return map;
  }, []);

  const corridorPaths = useMemo(
    () =>
      HUB_CORRIDORS.map(([fromId, toId], idx) => {
        const a = hubCoords[fromId];
        const b = hubCoords[toId];
        if (!a || !b) return null;
        return {
          id: `${fromId}-${toId}`,
          fromId,
          toId,
          d: buildCorridorPath(a, b, idx),
          accent: idx % 2 === 0 ? '#F26522' : '#138808',
          delay: (idx * 0.35) % 3,
          duration: 3.4 + (idx % 3) * 0.65,
        };
      }).filter(Boolean),
    [hubCoords]
  );

  const chakraCenter = { x: 222, y: 405, r: 44 };
  const chakraSpokes = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const angle = (i * Math.PI * 2) / 24;
        return {
          x1: chakraCenter.x + Math.cos(angle) * 7,
          y1: chakraCenter.y + Math.sin(angle) * 7,
          x2: chakraCenter.x + Math.cos(angle) * (chakraCenter.r - 3),
          y2: chakraCenter.y + Math.sin(angle) * (chakraCenter.r - 3),
        };
      }),
    []
  );

  // Cancel pending close timer cleanly
  const cancelCloseTimer = useCallback(() => {
    if (hoverCloseTimer.current) {
      clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
  }, []);

  const scheduleCloseIfOutside = useCallback(() => {
    cancelCloseTimer();
    hoverCloseTimer.current = setTimeout(() => {
      if (!isPointerOverCard.current && !isPointerOverStateId.current) {
        setHoveredState(null);
      }
    }, 140);
  }, [cancelCloseTimer]);

  const handleStateMouseEnter = useCallback(
    (stateId) => {
      // Ignore hover cards on coarse-pointer touch taps
      if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
        return;
      }
      isPointerOverStateId.current = stateId;
      cancelCloseTimer();
      setHoveredState(stateId);
    },
    [cancelCloseTimer]
  );

  const handleStateMouseLeave = useCallback(
    (stateId) => {
      if (isPointerOverStateId.current === stateId) {
        isPointerOverStateId.current = null;
      }
      scheduleCloseIfOutside();
    },
    [scheduleCloseIfOutside]
  );

  const handleStateClick = useCallback(
    (stateId) => {
      cancelCloseTimer();
      isPointerOverStateId.current = null;
      isPointerOverCard.current = false;
      setHoveredState(null);
      setSelectedState(stateId);
    },
    [cancelCloseTimer]
  );

  const closeSelectedPanel = useCallback(() => {
    setSelectedState(null);
    onExternalStateClear?.();
  }, [onExternalStateClear]);

  // Reset panel filters when state selection changes
  useEffect(() => {
    setPanelSearch('');
    setPanelCategory('All');
    setPanelStage('All Stages');
    setPanelSort('popular');
  }, [selectedState]);

  // Close drawer on Escape
  useEffect(() => {
    if (!selectedState) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeSelectedPanel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedState, closeSelectedPanel]);

  const activeHoverLoc = hoveredState ? stateById[hoveredState] : null;
  const activeHoverStartups = hoveredState ? startupsByState[hoveredState] || [] : [];
  const topHoverStartups = activeHoverStartups.slice(0, 3);

  // Compute exact viewport-safe floating card position beside the hovered state
  const updateCardPosition = useCallback(() => {
    if (!hoveredState || !svgRef.current || !activeHoverLoc || selectedState) {
      setCardCoords((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const svgRect = svgRef.current.getBoundingClientRect();
    const scaleX = svgRect.width / VIEWBOX_W;
    const scaleY = svgRect.height / VIEWBOX_H;

    const { bbox } = activeHoverLoc;
    const stateLeftPx = svgRect.left + (bbox.minX - VIEWBOX_X) * scaleX;
    const stateRightPx = svgRect.left + (bbox.maxX - VIEWBOX_X) * scaleX;
    const stateCenterYPx = svgRect.top + (bbox.cy - VIEWBOX_Y) * scaleY;

    const hasStartups = topHoverStartups.length > 0;
    const measuredW = floatingCardRef.current?.offsetWidth;
    const measuredH = floatingCardRef.current?.offsetHeight;
    const cardW = measuredW || (hasStartups ? Math.min(336, window.innerWidth - 24) : 248);
    const cardH = measuredH || (hasStartups ? 140 + topHoverStartups.length * 78 : 88);
    const gap = 14;

    // Prefer placing beside the right edge of the hovered state; flip to left if overflowing
    let left = stateRightPx + gap;
    if (left + cardW > window.innerWidth - 16) {
      left = stateLeftPx - cardW - gap;
    }
    left = Math.max(12, Math.min(left, window.innerWidth - cardW - 12));

    let top = stateCenterYPx - cardH * 0.45;
    top = Math.max(12, Math.min(top, window.innerHeight - cardH - 12));

    setCardCoords({ left, top, visible: true });
  }, [hoveredState, activeHoverLoc, selectedState, topHoverStartups.length]);

  useLayoutEffect(() => {
    updateCardPosition();
    const raf = requestAnimationFrame(updateCardPosition);
    return () => cancelAnimationFrame(raf);
  }, [updateCardPosition]);

  useEffect(() => {
    if (!hoveredState) return;
    const onScrollOrResize = () => updateCardPosition();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [hoveredState, updateCardPosition]);

  const selectedLoc = selectedState ? stateById[selectedState] : null;
  const selectedStartups = selectedState ? startupsByState[selectedState] || [] : [];

  const filteredPanelStartups = useMemo(() => {
    const q = panelSearch.trim().toLowerCase();
    const list = selectedStartups.filter((item) => {
      const matchCat = panelCategory === 'All' || item.category === panelCategory;
      const matchStage = panelStage === 'All Stages' || item.stage === panelStage;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.industry.toLowerCase().includes(q) ||
        item.headquarters.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q);
      return matchCat && matchStage && matchQ;
    });

    const sorted = [...list];
    if (panelSort === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (panelSort === 'stage') {
      const order = { 'Pre-Seed': 1, Seed: 2, 'Series A': 3, 'Growth / Public': 4 };
      sorted.sort((a, b) => (order[a.stage] || 9) - (order[b.stage] || 9));
    } else {
      sorted.sort(
        (a, b) =>
          computePopularityScore(b, savedIds, viewCounts) -
          computePopularityScore(a, savedIds, viewCounts)
      );
    }
    return sorted;
  }, [selectedStartups, panelSearch, panelCategory, panelStage, panelSort, savedIds, viewCounts]);

  const activeHighlightId = selectedState || hoveredState;
  const activeHighlightLoc = activeHighlightId ? stateById[activeHighlightId] : null;
  const activeHighlightAccent =
    (activeHighlightId && STATE_HUB_METADATA[activeHighlightId]?.accent) || '#F26522';

  const isHero = variant === 'hero';
  const prefix = isHero ? 'hero' : 'eco';

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Subtle saffron & green ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mx-auto max-w-[680px] opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 44% 24%, rgba(242, 101, 34, 0.12), transparent 48%), radial-gradient(circle at 56% 78%, rgba(19, 136, 8, 0.1), transparent 50%)',
        }}
      />

      <svg
        ref={svgRef}
        viewBox={`${VIEWBOX_X} ${VIEWBOX_Y} ${VIEWBOX_W} ${VIEWBOX_H}`}
        role="img"
        aria-label="Interactive geographical map of India startup ecosystem"
        className={`relative w-auto max-w-full overflow-visible select-none ${
          isHero ? 'h-full max-h-[86dvh]' : 'h-auto max-h-[76dvh]'
        }`}
      >
        <defs>
          <linearGradient id={`${prefix}-surfaceGrad`} x1="25%" y1="0%" x2="75%" y2="100%">
            <stop offset="0%" stopColor="#FFF6F0" />
            <stop offset="48%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F3FAF2" />
          </linearGradient>

          <filter id={`${prefix}-mapShadow`} x="-10%" y="-10%" width="125%" height="125%">
            <feDropShadow
              dx="4"
              dy="7"
              stdDeviation="6"
              floodColor="#16140F"
              floodOpacity="0.08"
            />
          </filter>

          <filter id={`${prefix}-elevateSaffron`} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow
              dx="0"
              dy="5"
              stdDeviation="5"
              floodColor="#F26522"
              floodOpacity="0.34"
            />
          </filter>

          <filter id={`${prefix}-elevateGreen`} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow
              dx="0"
              dy="5"
              stdDeviation="5"
              floodColor="#138808"
              floodOpacity="0.30"
            />
          </filter>

          <filter id={`${prefix}-hubGlow`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Extruded 3D depth silhouette */}
        <g transform="translate(3.5, 5.5)" opacity="0.42" aria-hidden="true">
          {stateLocations.map((loc) => (
            <path key={`${prefix}-depth-${loc.id}`} d={loc.path} fill="#E4E1D7" />
          ))}
        </g>

        {/* Subtle architectural Chakra watermark */}
        {isHero && (
          <g opacity="0.035" pointerEvents="none" aria-hidden="true">
            <circle
              cx={chakraCenter.x}
              cy={chakraCenter.y}
              r={chakraCenter.r}
              fill="none"
              stroke="#16140F"
              strokeWidth="1.2"
            />
            <circle cx={chakraCenter.x} cy={chakraCenter.y} r="5.5" fill="#16140F" />
            {chakraSpokes.map((s, i) => (
              <line
                key={`spoke-${i}`}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke="#16140F"
                strokeWidth="0.9"
              />
            ))}
          </g>
        )}

        {/* Base interactive state paths in STABLE DOM order (zero hover flicker!) */}
        <g filter={`url(#${prefix}-mapShadow)`}>
          {stateLocations.map((loc) => {
            const count = startupsByState[loc.id]?.length || 0;
            const hasData = count > 0;
            const isHovered = hoveredState === loc.id;
            const isSelected = selectedState === loc.id;

            return (
              <path
                key={loc.id}
                id={`${prefix}-state-${loc.id}`}
                data-state-id={loc.id}
                data-state-name={loc.name}
                d={loc.path}
                role="button"
                tabIndex={0}
                aria-label={`${loc.name}${hasData ? ` — ${count} startups` : ''}`}
                onMouseEnter={() => handleStateMouseEnter(loc.id)}
                onMouseLeave={() => handleStateMouseLeave(loc.id)}
                onClick={() => handleStateClick(loc.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleStateClick(loc.id);
                  }
                }}
                fill={
                  isHovered || isSelected
                    ? '#FFF7F0'
                    : hasData
                      ? '#FFFFFF'
                      : `url(#${prefix}-surfaceGrad)`
                }
                stroke={hasData ? '#CCC7BA' : '#E0DDD3'}
                strokeWidth={0.8}
                strokeLinejoin="round"
                className="cursor-pointer transition-colors duration-150 focus:outline-none"
              />
            );
          })}
        </g>

        {/* Non-interactive elevated highlight overlay + glowing location indicator */}
        {activeHighlightLoc && (
          <g pointerEvents="none">
            <path
              d={activeHighlightLoc.path}
              transform="translate(0, -2.5)"
              filter={
                activeHighlightAccent === '#138808'
                  ? `url(#${prefix}-elevateGreen)`
                  : `url(#${prefix}-elevateSaffron)`
              }
              fill={activeHighlightAccent === '#138808' ? '#ECF7EB' : '#FFF1E8'}
              stroke={activeHighlightAccent}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {!STATE_HUB_METADATA[activeHighlightLoc.id] && (
              <g transform="translate(0, -2.5)">
                <circle
                  cx={activeHighlightLoc.bbox.cx}
                  cy={activeHighlightLoc.bbox.cy}
                  r="8"
                  fill={activeHighlightAccent}
                  fillOpacity="0.24"
                />
                <circle
                  cx={activeHighlightLoc.bbox.cx}
                  cy={activeHighlightLoc.bbox.cy}
                  r="3.8"
                  fill="#FFFFFF"
                  stroke={activeHighlightAccent}
                  strokeWidth="1.8"
                  filter={`url(#${prefix}-hubGlow)`}
                />
              </g>
            )}
          </g>
        )}

        {/* Connecting ecosystem corridor arcs */}
        <g fill="none" pointerEvents="none" aria-hidden="true">
          {corridorPaths.map((arc) => {
            const isActiveArc =
              activeHighlightId === arc.fromId || activeHighlightId === arc.toId;
            return (
              <line
                key={`${prefix}-base-arc-${arc.id}`}
                x1={hubCoords[arc.fromId].x}
                y1={hubCoords[arc.fromId].y}
                x2={hubCoords[arc.toId].x}
                y2={hubCoords[arc.toId].y}
                stroke={isActiveArc ? activeHighlightAccent : '#16140F'}
                strokeOpacity={isActiveArc ? 0.42 : 0.09}
                strokeWidth={isActiveArc ? 1.35 : 0.85}
                strokeDasharray="3 3"
              />
            );
          })}

          {!shouldReduceMotion &&
            corridorPaths.map((arc) => (
              <motion.path
                key={`${prefix}-pulse-${arc.id}`}
                d={arc.d}
                stroke={arc.accent}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="24 180"
                filter={`url(#${prefix}-hubGlow)`}
                initial={{ strokeDashoffset: 204, opacity: 0 }}
                animate={{
                  strokeDashoffset: [204, 0],
                  opacity: [0, 0.8, 0.8, 0],
                }}
                transition={{
                  duration: arc.duration,
                  delay: arc.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
        </g>

        {/* Geographic hub dots & state names ONLY for states with verified startup records */}
        <g pointerEvents="none">
          {Object.values(STATE_HUB_METADATA).map((meta) => {
            const count = startupsByState[meta.id]?.length || 0;
            if (count === 0) return null;
            const pt = hubCoords[meta.id];
            const isHighlighted = hoveredState === meta.id || selectedState === meta.id;

            return (
              <g key={`${prefix}-hub-${meta.id}`}>
                {!shouldReduceMotion && (
                  <motion.circle
                    cx={pt.x}
                    cy={pt.y}
                    r="9.5"
                    fill={meta.accent}
                    initial={{ scale: 0.6, opacity: 0.35 }}
                    animate={{ scale: [0.65, 1.45, 0.65], opacity: [0.35, 0.04, 0.35] }}
                    transition={{ duration: 3.3, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHighlighted ? 5.8 : 4.5}
                  fill="#FFFFFF"
                  stroke={meta.accent}
                  strokeWidth={isHighlighted ? 2.2 : 1.7}
                  filter={`url(#${prefix}-hubGlow)`}
                />
                <circle cx={pt.x} cy={pt.y} r={isHighlighted ? 2.7 : 2} fill={meta.accent} />

                <text
                  x={pt.x + meta.labelOffset.dx}
                  y={pt.y + meta.labelOffset.dy}
                  textAnchor={meta.labelOffset.anchor}
                  className={`font-sans text-[10.5px] ${
                    isHighlighted ? 'fill-[#000000] font-bold' : 'fill-[#16140F]/85 font-semibold'
                  }`}
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#FFFFFF',
                    strokeWidth: '3.4px',
                    strokeLinejoin: 'round',
                  }}
                >
                  {meta.name}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Real-Time Viewport-Safe Floating Startup Card beside the hovered state */}
      <AnimatePresence>
        {hoveredState && activeHoverLoc && cardCoords.visible && !selectedState && (
          <motion.div
            ref={floatingCardRef}
            key={`floating-${hoveredState}`}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => {
              isPointerOverCard.current = true;
              cancelCloseTimer();
            }}
            onMouseLeave={() => {
              isPointerOverCard.current = false;
              scheduleCloseIfOutside();
            }}
            style={{
              position: 'fixed',
              left: `${cardCoords.left}px`,
              top: `${cardCoords.top}px`,
              zIndex: 45,
            }}
            className="hidden sm:block"
          >
            {topHoverStartups.length > 0 ? (
              <div className="w-[336px] rounded-[12px] border border-[#EAEAEA] bg-white p-4 shadow-[0_18px_44px_-12px_rgba(22,20,15,0.22)]">
                <div className="flex items-start justify-between gap-2 border-b border-[#EAEAEA] pb-2.5">
                  <div>
                    <span className="text-[10.5px] font-semibold tracking-[0.12em] text-[#F26522] uppercase">
                      Headquarters State
                    </span>
                    <h3 className="font-serif text-[21px] leading-tight text-[#000000]">
                      {activeHoverLoc.name}
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#F5F5F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#16140F] tabular-nums">
                    {activeHoverStartups.length}{' '}
                    {activeHoverStartups.length === 1 ? 'Startup' : 'Startups'}
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {topHoverStartups.map((st) => (
                    <div
                      key={st.id}
                      className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] p-2.5 transition-colors hover:border-[#16140F]/25"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <StartupLogo startup={st} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-bold text-[#16140F]">
                              {st.name}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#737373]">
                              <span>{st.industry}</span>
                              <span aria-hidden="true">·</span>
                              <span>{st.headquarters}</span>
                              {st.stage && (
                                <span className="rounded bg-white px-1.5 py-0.25 text-[10px] font-semibold text-[#16140F] border border-[#EAEAEA]">
                                  {st.stage}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        {st.website && (
                          <a
                            href={st.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Visit ${st.name} official website`}
                            className="shrink-0 rounded p-1 text-[#737373] transition-colors hover:text-[#F26522]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-[11.5px] text-[#737373]">
                        {st.shortDescription}
                      </p>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleStateClick(hoveredState)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#16140F] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#F26522]"
                >
                  <span>View All Startups</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="w-[248px] rounded-[12px] border border-[#EAEAEA] bg-white p-3.5 shadow-[0_14px_34px_-12px_rgba(22,20,15,0.2)]">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#737373]" />
                  <h3 className="font-serif text-[18px] leading-tight text-[#16140F]">
                    {activeHoverLoc.name}
                  </h3>
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[#737373]">
                  No startup listings available yet.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click / Tap Expanded Drawer: Desktop Side Panel & Mobile Bottom Sheet */}
      <AnimatePresence>
        {selectedLoc && (
          <div
            className="fixed inset-0 z-50"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedLoc.name} startups`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeSelectedPanel}
              className="fixed inset-0 bg-[#16140F]/40 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 40, y: 24 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, x: 0, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 40, y: 24 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 bottom-0 z-50 flex max-h-[86dvh] flex-col overflow-hidden rounded-t-2xl border border-[#EAEAEA] bg-[#FAFAF8] shadow-2xl lg:top-0 lg:right-0 lg:bottom-0 lg:left-auto lg:max-h-none lg:w-full lg:max-w-[560px] lg:rounded-t-none lg:rounded-l-2xl"
            >
              <div className="flex justify-center pt-2.5 lg:hidden" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-[#D6D3C9]" />
              </div>

              <div className="flex items-start justify-between gap-4 border-b border-[#EAEAEA] bg-white px-5 py-4 sm:px-6 sm:py-5">
                <div>
                  <button
                    type="button"
                    onClick={closeSelectedPanel}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F26522] hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Return to Complete India Map</span>
                  </button>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                    <h3 className="font-serif text-[28px] leading-tight text-[#000000]">
                      {selectedLoc.name}
                    </h3>
                    <span className="rounded-full border border-[#EAEAEA] bg-[#FAFAF8] px-2.5 py-0.5 text-xs font-semibold text-[#16140F] tabular-nums">
                      {selectedStartups.length}{' '}
                      {selectedStartups.length === 1 ? 'Startup' : 'Startups'}
                    </span>
                  </div>
                  {STATE_HUB_METADATA[selectedLoc.id]?.overview && (
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#737373]">
                      {STATE_HUB_METADATA[selectedLoc.id].overview}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeSelectedPanel}
                  aria-label="Close state panel"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] text-[#737373] transition-colors hover:border-[#16140F] hover:text-[#16140F]"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                {selectedStartups.length === 0 ? (
                  <div className="rounded-xl border border-[#EAEAEA] bg-white p-8 text-center">
                    <MapPin className="mx-auto h-7 w-7 text-[#737373]" />
                    <h4 className="mt-3 font-serif text-2xl text-[#16140F]">
                      No Startup Listings Available
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#737373]">
                      No verified startup listings are currently available for{' '}
                      <strong>{selectedLoc.name}</strong>.
                    </p>
                    <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => {
                          closeSelectedPanel();
                          onOpenFounderJoin?.();
                        }}
                        className="rounded-lg bg-[#F26522] px-4.5 py-2.5 text-sm font-semibold text-white hover:bg-[#dc5617]"
                      >
                        Register a Startup
                      </button>
                      <button
                        type="button"
                        onClick={closeSelectedPanel}
                        className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-4.5 py-2.5 text-sm font-semibold text-[#16140F] hover:border-[#16140F]"
                      >
                        Return to India Map
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 rounded-xl border border-[#EAEAEA] bg-white p-4">
                      <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                        <input
                          type="text"
                          value={panelSearch}
                          onChange={(e) => setPanelSearch(e.target.value)}
                          placeholder={`Search startups in ${selectedLoc.name}...`}
                          aria-label={`Search startups in ${selectedLoc.name}`}
                          className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] py-2 pr-8 pl-9 text-sm text-[#16140F] placeholder:text-[#737373] focus:border-[#16140F] focus:bg-white focus:outline-none"
                        />
                        {panelSearch && (
                          <button
                            type="button"
                            onClick={() => setPanelSearch('')}
                            aria-label="Clear search"
                            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#737373] hover:text-[#16140F]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <select
                          value={panelStage}
                          onChange={(e) => setPanelStage(e.target.value)}
                          aria-label="Filter by funding stage"
                          className="rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] px-3 py-2 text-[13px] font-medium text-[#16140F] focus:border-[#16140F] focus:outline-none"
                        >
                          {FUNDING_STAGES.map((stage) => (
                            <option key={stage} value={stage}>
                              {stage}
                            </option>
                          ))}
                        </select>

                        <div className="relative">
                          <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#737373]" />
                          <select
                            value={panelSort}
                            onChange={(e) => setPanelSort(e.target.value)}
                            aria-label="Sort startups"
                            className="w-full rounded-lg border border-[#EAEAEA] bg-[#FAFAF8] py-2 pr-3 pl-8.5 text-[13px] font-medium text-[#16140F] focus:border-[#16140F] focus:outline-none"
                          >
                            <option value="popular">Sort: Popularity</option>
                            <option value="stage">Sort: Stage</option>
                            <option value="name">Sort: Name A–Z</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 border-t border-[#EAEAEA] pt-3">
                        <button
                          type="button"
                          onClick={() => setPanelCategory('All')}
                          className={`rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors ${
                            panelCategory === 'All'
                              ? 'bg-[#16140F] text-white'
                              : 'border border-[#EAEAEA] bg-[#FAFAF8] text-[#16140F] hover:border-[#16140F]/30'
                          }`}
                        >
                          All
                        </button>
                        {STARTUP_CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setPanelCategory(cat)}
                            className={`rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors ${
                              panelCategory === cat
                                ? 'bg-[#F26522] text-white'
                                : 'border border-[#EAEAEA] bg-[#FAFAF8] text-[#16140F]/80 hover:border-[#16140F]/30'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs text-[#737373]">
                      <span>
                        Showing{' '}
                        <strong className="text-[#16140F]">{filteredPanelStartups.length}</strong> of{' '}
                        {selectedStartups.length} startups
                      </span>
                      <span>Headquartered in {selectedLoc.name}</span>
                    </div>

                    {filteredPanelStartups.length === 0 ? (
                      <div className="mt-4 rounded-xl border border-[#EAEAEA] bg-white p-6 text-center text-sm text-[#737373]">
                        No startups match those filters in {selectedLoc.name}.
                      </div>
                    ) : (
                      <div className="mt-4 space-y-3.5">
                        {filteredPanelStartups.map((startup) => (
                          <StartupCard
                            key={startup.id}
                            startup={startup}
                            isSaved={savedIds.includes(startup.id)}
                            onToggleSave={onToggleSave}
                            onViewDetails={onViewDetails}
                            compact
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
