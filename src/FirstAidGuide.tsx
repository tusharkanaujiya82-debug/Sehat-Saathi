import React, { useState, useEffect } from 'react'
import { Icon } from './App'

// ============================================================================
// 1. CPR RESUSCITATION ANIMATION (Adult DRSABCD Protocol)
// ============================================================================
interface CprAnimationProps {
  playing: boolean
  pov: 'Front' | 'Side' | 'Top'
  onTogglePlay: () => void
}

export function CprResuscitationAnimation({ playing, pov, onTogglePlay }: CprAnimationProps) {
  const [cprView, setCprView] = useState<'compress' | 'locate'>('compress')
  const [activeStage, setActiveStage] = useState<'all' | 'airway' | 'compress' | 'breaths'>('all')
  const [showPoster, setShowPoster] = useState(false)
  const [compressionCount, setCompressionCount] = useState(1)

  // Metronome for 100-120 bpm (approx 0.54s per compression cycle)
  useEffect(() => {
    if (!playing) return
    const interval = setInterval(() => {
      setCompressionCount((prev) => (prev >= 30 ? 1 : prev + 1))
    }, 540)
    return () => clearInterval(interval)
  }, [playing])

  const isGivingBreaths = compressionCount >= 29

  return (
    <div className="cpr-anim-container">
      {/* Top Controls Bar */}
      <div className="cpr-top-controls">
        <div className="patient-mode-toggle">
          <button
            type="button"
            className={cprView === 'compress' ? 'active' : ''}
            onClick={() => setCprView('compress')}
            title="Side profile showing 5-6 cm depth chest compressions"
          >
            ⚡ Side Compressions (5–6 cm)
          </button>
          <button
            type="button"
            className={cprView === 'locate' ? 'active' : ''}
            onClick={() => setCprView('locate')}
            title="Locate center of chest and realistic hand interlock grip"
          >
            🎯 Locate Target &amp; Hand Grip
          </button>
        </div>

        <div className="stage-filter-pills">
          <button
            type="button"
            className={activeStage === 'all' ? 'active' : ''}
            onClick={() => setActiveStage('all')}
          >
            Full DRSABCD
          </button>
          <button
            type="button"
            className={activeStage === 'airway' ? 'active' : ''}
            onClick={() => setActiveStage('airway')}
          >
            A · Airway
          </button>
          <button
            type="button"
            className={activeStage === 'compress' ? 'active' : ''}
            onClick={() => setActiveStage('compress')}
          >
            C · 30 Compressions
          </button>
          <button
            type="button"
            className={activeStage === 'breaths' ? 'active' : ''}
            onClick={() => setActiveStage('breaths')}
          >
            B · 2 Breaths
          </button>
          <button
            type="button"
            className={`btn-poster-toggle ${showPoster ? 'active' : ''}`}
            onClick={() => setShowPoster(!showPoster)}
          >
            {showPoster ? 'Hide Chart' : '📋 Resuscitation Chart'}
          </button>
        </div>
      </div>

      {/* Reference Chart Overlay */}
      {showPoster && (
        <div className="poster-modal-overlay" onClick={() => setShowPoster(false)}>
          <div className="poster-card" onClick={(e) => e.stopPropagation()}>
            <div className="poster-header">
              <h4>Official Resuscitation (CPR) DRSABCD Protocol</h4>
              <button type="button" onClick={() => setShowPoster(false)}>✕ Close</button>
            </div>
            <div className="poster-img-wrap">
              <img src="/first-aid/cpr-guide.jpg" alt="Resuscitation CPR DRSABCD Chart" />
            </div>
            <p className="poster-caption">
              Adult CPR: 2 Interlocked Hands · Center of Chest · 1/3 Chest Depth (5–6 cm) · 100–120 bpm · 30:2 Ratio.
            </p>
          </div>
        </div>
      )}

      {/* Main Resuscitation Scene Canvas */}
      <div className={`cpr-scene-canvas ${playing ? 'is-playing' : 'is-paused'}`}>
        {/* Metric Telemetry Badges */}
        <div className="cpr-telemetry-badge">
          <div className="counter-pill">
            <span className="dot-pulse" />
            <strong>{isGivingBreaths ? '2 RESCUE BREATHS' : `COMPRESSION ${compressionCount} / 30`}</strong>
          </div>
          <div className="depth-meter">
            <span>Rate:</span>
            <strong>100–120 bpm</strong>
          </div>
          <div className="depth-meter">
            <span>Target Depth:</span>
            <strong>5.0 – 6.0 cm</strong>
          </div>
        </div>

        {cprView === 'compress' ? (
          /* ====================================================================
             1A. HIGH-DEFINITION SIDE PROFILE COMPRESSION ANIMATION
             ==================================================================== */
          <svg viewBox="0 0 540 300" className="cpr-svg-art cpr-side-svg">
            <defs>
              <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e8f0ec" />
                <stop offset="100%" stopColor="#cfdfd8" />
              </linearGradient>
              <linearGradient id="skinBase" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f7d4c1" />
                <stop offset="100%" stopColor="#dca589" />
              </linearGradient>
              <linearGradient id="rescuerShirtGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>
              <linearGradient id="rescuerPantsGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="victimPantsGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <linearGradient id="victimShirtGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>
              <filter id="cprSoftShadow" x="-10%" y="-10%" width="120%" height="130%">
                <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#1e3a34" floodOpacity="0.12" />
              </filter>
            </defs>

            {/* Ground surface and grid line */}
            <rect x="10" y="255" width="520" height="35" rx="8" fill="url(#floorGrad)" />
            <line x1="10" y1="255" x2="530" y2="255" stroke="#b2cbbf" strokeWidth="2" />

            {/* CASUALTY / VICTIM (Supine on back, Head Tilt - Chin Lift) */}
            <g className="victim-body-group" filter="url(#cprSoftShadow)">
              {/* Floor contact shadow */}
              <ellipse cx="270" cy="256" rx="200" ry="8" fill="#173f3a" opacity="0.18" />

              {/* Patient Legs & Feet */}
              <g className="victim-legs">
                {/* Trousers */}
                <path
                  d="M 280 230
                     L 400 234
                     C 420 235, 450 240, 480 242
                     L 480 254
                     L 280 254
                     Z"
                  fill="url(#victimPantsGrad)"
                />
                {/* Shoes resting relaxed flat */}
                <path d="M 480 238 L 505 240 C 512 243, 514 254, 502 254 L 480 254 Z" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
              </g>

              {/* Patient Torso & Abdomen */}
              <g className="victim-torso">
                <path d="M 210 220 L 290 226 L 290 254 L 210 254 Z" fill="url(#victimShirtGrad)" />
                {/* Belt */}
                <rect x="278" y="226" width="8" height="28" fill="#0f172a" />
              </g>

              {/* Deflecting Chest & Sternum Area */}
              <g className={`victim-chest-sink ${playing && activeStage !== 'airway' && !isGivingBreaths ? 'animate-chest-sink' : ''}`}>
                {/* Chest Ribcage Wall */}
                <path
                  d="M 130 225
                     C 150 202, 195 200, 230 215
                     L 230 254
                     L 130 254
                     Z"
                  fill="url(#victimShirtGrad)"
                />
                {/* Exposed Sternum Area (Shirt open for AED/CPR) */}
                <path
                  d="M 160 205
                     C 180 203, 205 203, 220 212
                     L 215 228
                     C 195 222, 175 222, 160 225
                     Z"
                  fill="url(#skinBase)"
                  stroke="#c98a6b"
                  strokeWidth="1.5"
                />
                {/* Sternum Center Target Crosshair */}
                <circle cx="195" cy="214" r="14" fill="#ef4444" fillOpacity="0.15" stroke="#ef4444" strokeWidth="2" strokeDasharray="3 2" />
                <circle cx="195" cy="214" r="3.5" fill="#dc2626" />
                <line x1="195" y1="202" x2="195" y2="226" stroke="#ef4444" strokeWidth="1.5" />
                <line x1="183" y1="214" x2="207" y2="214" stroke="#ef4444" strokeWidth="1.5" />
              </g>

              {/* Patient Relaxed Arms at side */}
              <path d="M 145 228 C 170 236, 210 240, 260 244" stroke="url(#skinBase)" strokeWidth="14" strokeLinecap="round" fill="none" />

              {/* Patient Head & Airway (Head Tilted Back, Chin Lifted) */}
              <g className={`victim-head-airway ${activeStage === 'airway' ? 'airway-highlight' : ''}`}>
                {/* Neck Extended Backward */}
                <path d="M 115 235 L 140 228 L 138 250 L 115 250 Z" fill="url(#skinBase)" />
                {/* Head resting back */}
                <ellipse cx="98" cy="226" rx="22" ry="20" fill="url(#skinBase)" />
                {/* Chin pointing upward (Open Airway) */}
                <path d="M 108 215 Q 120 216 122 225 Q 115 236 102 238" fill="url(#skinBase)" stroke="#c48668" strokeWidth="1.5" />
                {/* Mouth slightly open for rescue breathing */}
                <path d="M 112 218 Q 115 222 110 224" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />
                {/* Eye (closed relaxed) */}
                <path d="M 98 220 Q 102 218 105 221" stroke="#5c3924" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                {/* Hair */}
                <path d="M 76 226 C 76 210, 94 205, 106 208 C 96 214, 82 222, 80 238 Z" fill="#3b271d" />
              </g>

              {/* Airway Tilt Visual Hands (When Airway tab is selected) */}
              {(activeStage === 'airway' || activeStage === 'all') && (
                <g className="airway-guidance-markers">
                  <path d="M 95 190 C 95 200, 102 206, 106 208" stroke="#1b4d3e" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M 120 246 C 120 238, 122 230, 122 226" stroke="#1b4d3e" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <rect x="60" y="170" width="115" height="20" rx="10" fill="#173f3a" />
                  <text x="117" y="183" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                    HEAD-TILT · CHIN-LIFT
                  </text>
                </g>
              )}
            </g>

            {/* RESCUER (Defined Kneeling Position, Straight Locked Arms, 90° Force) */}
            <g className={`rescuer-figure-group ${playing && activeStage !== 'airway' && !isGivingBreaths ? 'animate-rescuer-pump' : ''}`}>
              {/* Lower Body: Kneeling beside patient */}
              <g className="rescuer-kneeling-legs">
                {/* Thigh & Knee bent on ground */}
                <path
                  d="M 125 180
                     L 155 180
                     L 165 255
                     L 105 255
                     L 100 230
                     Z"
                  fill="url(#rescuerPantsGrad)"
                />
                {/* Rescuer Boots flat on floor */}
                <ellipse cx="95" cy="254" rx="14" ry="6" fill="#0f172a" />
              </g>

              {/* Rescuer Torso (Straight spine leaning forward over sternum) */}
              <g className="rescuer-torso">
                <path
                  d="M 125 180
                     L 175 180
                     L 208 95
                     L 158 95
                     Z"
                  fill="url(#rescuerShirtGrad)"
                />
                {/* White First-Aid Cross on Shoulder/Back */}
                <g transform="translate(172, 128) scale(0.65)">
                  <rect x="-8" y="-3" width="16" height="6" fill="#ffffff" rx="1.5" />
                  <rect x="-3" y="-8" width="6" height="16" fill="#ffffff" rx="1.5" />
                </g>
              </g>

              {/* Rescuer Head & Face (Focused downward at patient's chest) */}
              <g className="rescuer-head">
                <circle cx="178" cy="62" r="19" fill="url(#skinBase)" />
                {/* Hair */}
                <path d="M 160 62 C 160 45, 185 42, 196 52 C 188 56, 172 58, 166 70 Z" fill="#2d1c14" />
                {/* Eye focused downward */}
                <circle cx="184" cy="64" r="2" fill="#2d1c14" />
                {/* Ear */}
                <ellipse cx="168" cy="64" rx="3.5" ry="5.5" fill="#dca589" />
              </g>

              {/* LOCKED STRAIGHT ARMS (True 90° Vertical Force Line from Shoulder to Sternum) */}
              <g className="rescuer-locked-arms">
                {/* Shoulder Joint (Directly vertical above sternum at x=195) */}
                <circle cx="195" cy="98" r="10" fill="url(#rescuerShirtGrad)" />

                {/* Left Arm (Straight vertical, no elbow bend) */}
                <line x1="193" y1="102" x2="193" y2="198" stroke="url(#skinBase)" strokeWidth="13" strokeLinecap="round" />
                {/* Right Arm (Straight vertical) */}
                <line x1="198" y1="102" x2="198" y2="198" stroke="#d59a7f" strokeWidth="12" strokeLinecap="round" />

                {/* Interlocked Hands Clasp (Placed squarely on sternum) */}
                <ellipse cx="195" cy="204" rx="13" ry="8" fill="#c4886b" stroke="#783e20" strokeWidth="1.5" />
                <path d="M 188 200 Q 195 195 202 200" stroke="#783e20" strokeWidth="2" fill="none" />
              </g>

              {/* 90° Vertical Force Guide Arrow */}
              <g className="force-direction-guide">
                <line x1="195" y1="105" x2="195" y2="185" stroke="#f59e0b" strokeWidth="3" strokeDasharray="5 3" />
                <polygon points="189,185 201,185 195,196" fill="#f59e0b" />
                <rect x="208" y="135" width="92" height="20" rx="6" fill="#1e293b" />
                <text x="254" y="148" textAnchor="middle" fontSize="8" fontWeight="800" fill="#facc15">
                  90° LOCKED ARMS
                </text>
              </g>
            </g>

            {/* LIVE DEPTH GAUGE (Right-hand telemetry ruler) */}
            <g className="depth-gauge-ruler" transform="translate(460, 50)">
              <rect x="0" y="0" width="60" height="175" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
              <text x="30" y="18" textAnchor="middle" fontSize="9" fontWeight="800" fill="#94a3b8">
                DEPTH
              </text>
              {/* Ruler Tick Marks */}
              <line x1="12" y1="35" x2="28" y2="35" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="34" y="38" fontSize="8" fill="#cbd5e1">0 cm</text>
              
              <line x1="15" y1="65" x2="25" y2="65" stroke="#64748b" strokeWidth="1" />
              <text x="34" y="68" fontSize="7.5" fill="#64748b">2.5 cm</text>

              {/* 5-6 cm Target Zone (Green Highlight Band) */}
              <rect x="8" y="95" width="44" height="36" rx="4" fill="#166534" fillOpacity="0.4" stroke="#22c55e" strokeWidth="1.5" />
              <line x1="10" y1="105" x2="28" y2="105" stroke="#22c55e" strokeWidth="2" />
              <text x="33" y="108" fontSize="8.5" fontWeight="800" fill="#4ade80">5.0 cm</text>
              <line x1="10" y1="125" x2="28" y2="125" stroke="#22c55e" strokeWidth="2" />
              <text x="33" y="128" fontSize="8.5" fontWeight="800" fill="#4ade80">6.0 cm</text>

              {/* Dynamic Compression Needle */}
              <g className={`gauge-needle-indicator ${playing && activeStage !== 'airway' && !isGivingBreaths ? 'animate-gauge-needle' : ''}`}>
                <polygon points="5,35 14,31 14,39" fill="#f59e0b" />
                <line x1="12" y1="35" x2="52" y2="35" stroke="#f59e0b" strokeWidth="2" />
              </g>

              <rect x="5" y="145" width="50" height="22" rx="4" fill="#0f172a" />
              <text x="30" y="159" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#38bdf8">
                {playing ? '5.5 cm OK' : 'PAUSED'}
              </text>
            </g>

            {/* Rescue Breath Overlay (When 30 compressions complete) */}
            {isGivingBreaths && (
              <g className="rescue-breath-pulse">
                <circle cx="108" cy="220" r="32" fill="#38bdf820" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 3" />
                <rect x="40" y="110" width="160" height="26" rx="13" fill="#0284c7" />
                <text x="120" y="126" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
                  💨 2 RESCUE BREATHS (1 SEC EACH)
                </text>
              </g>
            )}
          </svg>
        ) : (
          /* ====================================================================
             1B. MAIN PART IN CPR: LOCATING PUMP SPOT & REALISTIC HAND FIST GRIP
             ==================================================================== */
          <svg viewBox="0 0 540 300" className="cpr-svg-art cpr-locate-svg">
            <defs>
              <linearGradient id="panelBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#f1f7f5" />
              </linearGradient>
              <linearGradient id="boneGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef3c7" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
              <linearGradient id="heartGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f87171" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#dc2626" stopOpacity="0.95" />
              </linearGradient>
            </defs>

            {/* Background Divider Cards */}
            {/* Left Card: Locating Sternum & Target */}
            <rect x="10" y="10" width="255" height="280" rx="12" fill="url(#panelBg)" stroke="#cce3dc" strokeWidth="1.5" />
            <rect x="20" y="20" width="165" height="22" rx="6" fill="#173f3a" />
            <text x="102" y="34" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
              1. LOCATE WHERE TO PUMP
            </text>

            {/* Right Card: How to Clasp / Make Fist */}
            <rect x="275" y="10" width="255" height="280" rx="12" fill="url(#panelBg)" stroke="#cce3dc" strokeWidth="1.5" />
            <rect x="285" y="20" width="175" height="22" rx="6" fill="#173f3a" />
            <text x="372" y="34" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
              2. HAND LOCK &amp; FIST TECHNIQUE
            </text>

            {/* ---------------- LEFT PANEL: ANATOMICAL CHEST TARGET ---------------- */}
            <g className="chest-landmarks-group" transform="translate(15, 45)">
              {/* Torso Outline */}
              <path
                d="M 30 50
                   C 30 20, 75 15, 120 15
                   C 165 15, 210 20, 210 50
                   L 215 160
                   C 215 190, 170 200, 120 200
                   C 70 200, 25 190, 25 160
                   Z"
                fill="#f8faf9"
                stroke="#a7c8be"
                strokeWidth="2"
              />

              {/* Clavicles (Collar bones) */}
              <path d="M 45 40 Q 80 48 115 42" stroke="#d4b483" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M 125 42 Q 160 48 195 40" stroke="#d4b483" strokeWidth="3.5" strokeLinecap="round" fill="none" />

              {/* Ribcage Outline */}
              <path d="M 115 50 C 75 55, 55 75, 55 95 C 55 125, 75 145, 115 155" stroke="#e2d4be" strokeWidth="2.5" fill="none" />
              <path d="M 125 50 C 165 55, 185 75, 185 95 C 185 125, 165 145, 125 155" stroke="#e2d4be" strokeWidth="2.5" fill="none" />

              {/* Heart Silhouette (Behind left costal ribs) */}
              <path
                d="M 120 85
                   C 115 65, 85 70, 85 90
                   C 85 110, 110 128, 120 135
                   C 130 128, 155 110, 155 90
                   C 155 70, 125 65, 120 85
                   Z"
                fill="url(#heartGrad)"
                className="heart-pulse-anim"
              />
              <text x="100" y="105" fontSize="7.5" fontWeight="700" fill="#ffffff" opacity="0.9">HEART</text>

              {/* Breastbone (Sternum) */}
              <rect x="113" y="45" width="14" height="85" rx="6" fill="url(#boneGrad)" stroke="#d97706" strokeWidth="2" />
              {/* Lower Xiphoid tip */}
              <polygon points="115,130 125,130 120,142" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />

              {/* Inter-nipple Horizontal Guideline */}
              <line x1="45" y1="92" x2="195" y2="92" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4 3" />
              <circle cx="58" cy="92" r="3.5" fill="#0284c7" />
              <circle cx="182" cy="92" r="3.5" fill="#0284c7" />
              <text x="120" y="86" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#0284c7">
                INTER-NIPPLE LINE
              </text>

              {/* TARGET RETICLE (Lower Half of Sternum) */}
              <g className="pump-target-reticle">
                <circle cx="120" cy="110" r="18" fill="#ef4444" fillOpacity="0.18" stroke="#ef4444" strokeWidth="2" strokeDasharray="3 2" className="reticle-ring" />
                <circle cx="120" cy="110" r="8" fill="#ef4444" fillOpacity="0.4" stroke="#dc2626" strokeWidth="2" />
                <circle cx="120" cy="110" r="3" fill="#ffffff" />
                <line x1="120" y1="88" x2="120" y2="132" stroke="#dc2626" strokeWidth="1.5" />
                <line x1="98" y1="110" x2="142" y2="110" stroke="#dc2626" strokeWidth="1.5" />
              </g>

              {/* ANIMATED TARGET ARROW (Bounces and points to sternum target) */}
              <g className="target-locator-arrow">
                <path d="M 175 60 Q 155 75 132 102" stroke="#dc2626" strokeWidth="3" fill="none" />
                <polygon points="126,108 136,104 130,97" fill="#dc2626" />
                <rect x="135" y="45" width="85" height="18" rx="4" fill="#dc2626" />
                <text x="177" y="57" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">
                  🎯 PUSH HERE
                </text>
              </g>

              {/* Landmark Instruction Callouts */}
              <rect x="15" y="165" width="210" height="32" rx="6" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.2" />
              <text x="120" y="177" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#065f46">
                LOWER HALF OF BREASTBONE
              </text>
              <text x="120" y="190" textAnchor="middle" fontSize="7.5" fill="#047857">
                Place heel of hand precisely in the center of the chest
              </text>
            </g>

            {/* ---------------- RIGHT PANEL: REALISTIC HAND CLASP / FIST ---------------- */}
            <g className="hand-fist-technique-group" transform="translate(285, 45)">
              {/* Arm & Wrist Alignment */}
              <path d="M 120 10 L 120 50" stroke="#dca589" strokeWidth="24" strokeLinecap="round" />
              <line x1="120" y1="10" x2="120" y2="60" stroke="#991b1b" strokeWidth="2" strokeDasharray="3 2" />
              <text x="155" y="28" fontSize="8" fontWeight="800" fill="#991b1b">
                LOCKED WRIST
              </text>

              {/* BOTTOM HAND (Heel placed flat on sternum) */}
              <g className="bottom-hand-illustration">
                {/* Palm Base / Heel */}
                <ellipse cx="120" cy="85" rx="26" ry="16" fill="#f7d4c1" stroke="#a66343" strokeWidth="2" />
                
                {/* HEEL CONTACT ZONE HIGHLIGHT (Crucial point) */}
                <ellipse cx="120" cy="92" rx="17" ry="9" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" className="heel-glow-pulse" />
                <text x="120" y="95" textAnchor="middle" fontSize="7" fontWeight="800" fill="#854d0e">
                  HEEL ONLY
                </text>

                {/* Extended bottom fingers */}
                <path d="M 98 80 L 72 90" stroke="#f7d4c1" strokeWidth="7" strokeLinecap="round" />
                <path d="M 103 86 L 76 102" stroke="#f7d4c1" strokeWidth="7" strokeLinecap="round" />
                <path d="M 112 92 L 88 114" stroke="#f7d4c1" strokeWidth="7" strokeLinecap="round" />
                <path d="M 122 95 L 105 120" stroke="#f7d4c1" strokeWidth="7" strokeLinecap="round" />
              </g>

              {/* TOP HAND (Interlacing Fingers Over Top) */}
              <g className="top-hand-illustration">
                {/* Top hand palm overlay */}
                <ellipse cx="124" cy="72" rx="24" ry="15" fill="#f0be9f" stroke="#8d4a2b" strokeWidth="2" />
                {/* Interlacing fingers curling between bottom knuckles */}
                <path d="M 110 74 C 95 86, 85 96, 78 106" stroke="#e0a685" strokeWidth="8" strokeLinecap="round" fill="none" />
                <path d="M 118 78 C 105 92, 95 106, 90 118" stroke="#e0a685" strokeWidth="8" strokeLinecap="round" fill="none" />
                <path d="M 128 80 C 118 96, 110 112, 108 126" stroke="#e0a685" strokeWidth="8" strokeLinecap="round" fill="none" />
                <path d="M 138 80 C 132 96, 126 112, 125 126" stroke="#e0a685" strokeWidth="7.5" strokeLinecap="round" fill="none" />

                {/* Thumb grasping side */}
                <path d="M 144 72 C 155 76, 158 88, 150 94" stroke="#e0a685" strokeWidth="7" strokeLinecap="round" fill="none" />
              </g>

              {/* FINGERS PULLED UP ARROWS (Key CPR rule: fingers must NOT press ribs) */}
              <g className="fingers-lifted-guideline">
                <path d="M 72 125 Q 60 110 65 95" stroke="#0284c7" strokeWidth="2" fill="none" />
                <polygon points="63,94 67,90 71,95" fill="#0284c7" />
                <rect x="10" y="132" width="105" height="18" rx="4" fill="#0284c7" />
                <text x="62" y="144" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff">
                  FINGERS PULLED UP
                </text>
              </g>

              {/* 3 Step Practical Badges */}
              <g transform="translate(10, 160)">
                <rect x="0" y="0" width="215" height="48" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
                <text x="10" y="14" fontSize="8" fontWeight="800" fill="#0f172a">
                  1. Place heel of bottom hand on lower sternum.
                </text>
                <text x="10" y="27" fontSize="8" fontWeight="800" fill="#0f172a">
                  2. Interlace top fingers tightly between bottom knuckles.
                </text>
                <text x="10" y="40" fontSize="8.5" fontWeight="900" fill="#dc2626">
                  3. Keep fingers lifted off ribs · Push ONLY with heel!
                </text>
              </g>
            </g>
          </svg>
        )}

        {/* Compression Depth / Cycle Indicator */}
        <div className="cpr-depth-legend">
          <div className="legend-item">
            <span className="box-indicator green" />
            <small>Optimal 5–6 cm depth (Allow 100% full chest recoil)</small>
          </div>
          <div className="legend-item">
            <span className="box-indicator amber" />
            <small>Push hard &amp; fast at 100–120 bpm (30 compressions : 2 breaths)</small>
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="cpr-actions-bar">
        <button type="button" className="btn-cpr-play" onClick={onTogglePlay}>
          <Icon name="play" size={16} />
          {playing ? 'Pause Animation' : 'Resume CPR Beat (110 BPM)'}
        </button>
      </div>
    </div>
  )
}

// ============================================================================
// 2. SEVERE BLEEDING TOURNIQUET ANIMATION (Cleveland Clinic Guide)
// ============================================================================
export function SevereBleedingTourniquetAnimation() {
  const [activeStep, setActiveStep] = useState<number>(0) // 0 = continuous, 1 = slide, 2 = twist, 3 = lock
  const [showPoster, setShowPoster] = useState(false)
  const [isCinching, setIsCinching] = useState(true)

  useEffect(() => {
    if (activeStep !== 0) return
    const timer = setInterval(() => {
      setIsCinching((prev) => !prev)
    }, 4500)
    return () => clearInterval(timer)
  }, [activeStep])

  // Determine stage flags
  const isSlideActive = activeStep === 1 || activeStep === 0
  const isTwistActive = activeStep === 2 || (activeStep === 0 && isCinching)
  const isLockedActive = activeStep === 3 || (activeStep === 0 && !isCinching)

  return (
    <div className="bleeding-tourniquet-container">
      {/* Step Selector & Reference Toggle */}
      <div className="tourniquet-nav-bar">
        <div className="tourniquet-step-tabs">
          <button
            type="button"
            className={activeStep === 0 ? 'active' : ''}
            onClick={() => setActiveStep(0)}
          >
            All Steps (Auto-Cycle)
          </button>
          <button
            type="button"
            className={activeStep === 1 ? 'active' : ''}
            onClick={() => setActiveStep(1)}
          >
            1. Slide Bandage (&ge; 2 in)
          </button>
          <button
            type="button"
            className={activeStep === 2 ? 'active' : ''}
            onClick={() => setActiveStep(2)}
          >
            2. Insert &amp; Twist Stick
          </button>
          <button
            type="button"
            className={activeStep === 3 ? 'active' : ''}
            onClick={() => setActiveStep(3)}
          >
            3. Lock &amp; Note Time
          </button>
        </div>

        <button
          type="button"
          className="btn-poster-toggle"
          onClick={() => setShowPoster(!showPoster)}
        >
          {showPoster ? 'Hide Chart' : '📋 Cleveland Clinic Guide'}
        </button>
      </div>

      {/* Poster Lightbox Overlay */}
      {showPoster && (
        <div className="poster-modal-overlay" onClick={() => setShowPoster(false)}>
          <div className="poster-card" onClick={(e) => e.stopPropagation()}>
            <div className="poster-header">
              <h4>Cleveland Clinic Official Tourniquet Guide</h4>
              <button type="button" onClick={() => setShowPoster(false)}>✕ Close</button>
            </div>
            <div className="poster-img-wrap">
              <img src="/first-aid/tourniquet-guide.jpg" alt="Cleveland Clinic Tourniquet Guide" />
            </div>
            <p className="poster-caption">
              1. Slide fabric &ge; 2 in above cut · 2. Tie knot &amp; twist stick until bleeding stops · 3. Lock stick &amp; note time.
            </p>
          </div>
        </div>
      )}

      {/* Main Tourniquet Animation Canvas */}
      <div className="tourniquet-stage-canvas">
        {/* Stage Status Kicker Banner */}
        <div className="tourniquet-kicker-banner">
          {activeStep === 1 || (activeStep === 0 && !isTwistActive && !isLockedActive) ? (
            <span className="banner-text alert">
              STEP 1: Slide wide fabric &ge; 2 inches (5 cm) above the cut · Never place on joint
            </span>
          ) : isTwistActive ? (
            <span className="banner-text alert">
              STEP 2: Insert rigid stick &amp; rotate 360° until bright red bleeding completely stops
            </span>
          ) : (
            <span className="banner-text success">
              STEP 3: Lock windlass in place · Write exact application time on limb · Keep visible
            </span>
          )}
        </div>

        {/* Anatomical Leg SVG Scene */}
        <svg viewBox="0 0 520 270" className="tourniquet-svg-art">
          <defs>
            <linearGradient id="legSkin" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f7d0b7" />
              <stop offset="60%" stopColor="#e2ad91" />
              <stop offset="100%" stopColor="#c78c6e" />
            </linearGradient>
            <linearGradient id="bandageFabric" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ece6da" />
              <stop offset="50%" stopColor="#fdfbf7" />
              <stop offset="100%" stopColor="#d5cebe" />
            </linearGradient>
            <linearGradient id="stickWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7a4b27" />
              <stop offset="50%" stopColor="#a36e43" />
              <stop offset="100%" stopColor="#543015" />
            </linearGradient>
          </defs>

          {/* Background Table / Surface */}
          <rect x="20" y="235" width="480" height="25" rx="10" fill="#d8e5df" />

          {/* ANATOMICAL LEG (Thigh -> Knee -> Lower Leg / Calf) */}
          <g className="anatomical-leg-group">
            {/* Thigh (Left) to Knee (Center) to Calf/Foot (Right) */}
            <path
              d="M 40 85
                 C 100 80, 160 88, 230 100
                 C 290 108, 360 115, 450 120
                 L 450 195
                 C 370 190, 300 182, 240 178
                 C 170 172, 100 180, 40 185
                 Z"
              fill="url(#legSkin)"
              stroke="#a87153"
              strokeWidth="2.5"
            />
            {/* Knee Patella Contour lines */}
            <path d="M 245 125 C 255 135, 255 150, 246 160" stroke="#c08668" strokeWidth="2.5" fill="none" opacity="0.6" />
          </g>

          {/* DEEP CUT / WOUND (Lower Leg / Shin) */}
          <g className="leg-wound-assembly" transform="translate(365, 142)">
            {/* Laceration tissue */}
            <ellipse cx="0" cy="0" rx="18" ry="7" fill="#580b0b" />
            <path d="M -16 0 Q 0 -4 16 0 Q 0 4 -16 0" fill="#991b1b" stroke="#3b0808" strokeWidth="1" />

            {/* Wound Label */}
            <text x="0" y="24" textAnchor="middle" fontSize="8" fontWeight="800" fill="#7f1d1d">
              BLEEDING CUT
            </text>

            {/* Active Bleeding Streams & Droplets (Fades out when stick twists) */}
            <g className={`wound-blood-streams ${isTwistActive || isLockedActive ? 'fading-bleeding' : 'active-bleeding'}`}>
              <path d="M -8 2 Q -10 16 -12 28" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M 2 3 Q 4 20 6 32" stroke="#b91c1c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M 10 2 Q 12 14 14 24" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              {/* Dripping blood drops */}
              <circle cx="-12" cy="34" r="3" fill="#991b1b" className="drop-anim d1" />
              <circle cx="6" cy="38" r="3.5" fill="#991b1b" className="drop-anim d2" />
              <circle cx="14" cy="30" r="2.5" fill="#991b1b" className="drop-anim d3" />
            </g>
          </g>

          {/* 2 INCHES GUIDELINE ARROW */}
          <g className="measurement-guideline" transform="translate(195, 60)">
            <line x1="0" y1="20" x2="160" y2="20" stroke="#1b4d3e" strokeWidth="1.5" strokeDasharray="3 2" />
            <line x1="0" y1="14" x2="0" y2="26" stroke="#1b4d3e" strokeWidth="2" />
            <line x1="160" y1="14" x2="160" y2="26" stroke="#1b4d3e" strokeWidth="2" />
            <rect x="35" y="8" width="90" height="18" rx="9" fill="#1b4d3e" />
            <text x="80" y="20" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">
              &ge; 2 INCHES (5 CM)
            </text>
          </g>

          {/* FABRIC BANDAGE & TOURNIQUET ASSEMBLY (Slides & Cinches on Thigh) */}
          <g
            className={`tourniquet-bandage-assembly ${
              isSlideActive ? 'slide-in-place' : ''
            } ${isTwistActive || isLockedActive ? 'cinched-tight' : ''}`}
          >
            {/* Wide Fabric Loop (Thigh strap) */}
            <path
              d="M 170 85
                 L 198 88
                 L 198 184
                 L 170 182
                 Z"
              fill="url(#bandageFabric)"
              stroke="#686255"
              strokeWidth="2.5"
            />
            {/* Fabric folds and tails */}
            <path d="M 185 92 Q 190 120 185 152" stroke="#d5cebe" strokeWidth="2" fill="none" />
            <path d="M 170 88 Q 148 70 135 78 Q 155 92 170 94" fill="url(#bandageFabric)" stroke="#686255" strokeWidth="2" />
            <path d="M 180 92 Q 205 68 220 74 Q 198 90 185 96" fill="url(#bandageFabric)" stroke="#686255" strokeWidth="2" />

            {/* Loose / Cinching Knot */}
            <ellipse cx="184" cy="120" rx="16" ry="12" fill="#eae3d5" stroke="#5a5448" strokeWidth="2.5" />

            {/* STICK / WINDLASS (Twisting and Rotating 360°) */}
            <g className={`windlass-stick-group ${isTwistActive ? 'rotating-stick' : isLockedActive ? 'locked-stick' : 'resting-stick'}`}>
              {/* Wooden Stick */}
              <rect x="178" y="70" width="12" height="100" rx="5" fill="url(#stickWood)" stroke="#3b2313" strokeWidth="2" />
              <line x1="184" y1="75" x2="184" y2="165" stroke="#9e785a" strokeWidth="1.5" opacity="0.6" />

              {/* Rotational Action Arrows (Indicating twisting motion) */}
              {isTwistActive && (
                <g className="twist-arrows-overlay">
                  <path d="M 155 110 A 30 30 0 0 1 215 110" fill="none" stroke="#e67e22" strokeWidth="3" strokeDasharray="4 2" />
                  <polygon points="215,105 222,112 215,119" fill="#e67e22" />
                  <path d="M 215 130 A 30 30 0 0 1 155 130" fill="none" stroke="#e67e22" strokeWidth="3" strokeDasharray="4 2" />
                  <polygon points="155,135 148,128 155,121" fill="#e67e22" />
                </g>
              )}
            </g>

            {/* LOCK KNOT (Tied around stick in Step 3) */}
            {isLockedActive && (
              <g className="lock-knot-element">
                <path d="M 166 112 Q 184 105 202 112 Q 184 125 166 112" fill="#fdfbf7" stroke="#4a4439" strokeWidth="2.5" />
                <path d="M 172 100 Q 155 120 162 135" stroke="#fdfbf7" strokeWidth="5" strokeLinecap="round" fill="none" />
                <path d="M 196 100 Q 212 120 205 135" stroke="#fdfbf7" strokeWidth="5" strokeLinecap="round" fill="none" />
              </g>
            )}
          </g>

          {/* TIME STAMP BADGE (When Tourniquet is Locked) */}
          {isLockedActive && (
            <g className="tourniquet-time-tag">
              <rect x="130" y="195" width="170" height="34" rx="8" fill="#1b4d3e" stroke="#87d1bc" strokeWidth="2" />
              <circle cx="145" cy="212" r="5" fill="#4ade80" />
              <text x="160" y="210" fontSize="9" fontWeight="800" fill="#ffffff">
                LOCKED · TIME NOTED
              </text>
              <text x="160" y="222" fontSize="8" fill="#c3e8de">
                07:45 AM (DO NOT REMOVE)
              </text>
            </g>
          )}
        </svg>

        {/* Real-time Status Caption */}
        <div className="tourniquet-status-strip">
          <div className="status-item">
            <span className={`status-led ${isLockedActive ? 'green' : 'amber'}`} />
            <span>
              {isLockedActive
                ? 'Bleeding completely controlled · Arterial flow stopped'
                : isTwistActive
                ? 'Stick rotating · Bandage cinching tight into thigh...'
                : 'Bandage positioned &ge; 2 inches (5 cm) above wound'}
            </span>
          </div>
          <span className="emergency-call-pill">🚨 Emergency 112 Dispatched</span>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// 3. SPRAIN R.I.C.E. ANIMATION (Rest, Ice, Compress, Elevate)
// ============================================================================
export function SprainRiceAnimation() {
  const [activeStepTab, setActiveStepTab] = useState<'ALL' | 'R' | 'I' | 'C' | 'E'>('ALL')
  const [showPoster, setShowPoster] = useState(false)
  const [iceTimer, setIceTimer] = useState(15)

  useEffect(() => {
    const timer = setInterval(() => {
      setIceTimer((prev) => (prev <= 1 ? 20 : prev - 1))
    }, 1800)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="sprain-rice-container">
      {/* Top Navigation & Poster Toggle */}
      <div className="rice-nav-bar">
        <div className="rice-step-tabs">
          <button
            type="button"
            className={activeStepTab === 'ALL' ? 'active' : ''}
            onClick={() => setActiveStepTab('ALL')}
          >
            All 4 Steps (Overview)
          </button>
          <button
            type="button"
            className={activeStepTab === 'R' ? 'active' : ''}
            onClick={() => setActiveStepTab('R')}
          >
            R · Rest
          </button>
          <button
            type="button"
            className={activeStepTab === 'I' ? 'active' : ''}
            onClick={() => setActiveStepTab('I')}
          >
            I · Ice
          </button>
          <button
            type="button"
            className={activeStepTab === 'C' ? 'active' : ''}
            onClick={() => setActiveStepTab('C')}
          >
            C · Compress
          </button>
          <button
            type="button"
            className={activeStepTab === 'E' ? 'active' : ''}
            onClick={() => setActiveStepTab('E')}
          >
            E · Elevate
          </button>
        </div>

        <button
          type="button"
          className="btn-poster-toggle"
          onClick={() => setShowPoster(!showPoster)}
        >
          {showPoster ? 'Hide Chart' : '📋 First Aid R.I.C.E. Poster'}
        </button>
      </div>

      {/* Poster Modal */}
      {showPoster && (
        <div className="poster-modal-overlay" onClick={() => setShowPoster(false)}>
          <div className="poster-card" onClick={(e) => e.stopPropagation()}>
            <div className="poster-header">
              <h4>FIRST AID R.I.C.E. Protocol (Rest · Ice · Compress · Elevate)</h4>
              <button type="button" onClick={() => setShowPoster(false)}>✕ Close</button>
            </div>
            <div className="poster-img-wrap">
              <img src="/first-aid/rice-guide.jpg" alt="First Aid RICE Chart" />
            </div>
            <p className="poster-caption">
              R - Rest the joint · I - Apply ice pack for 15-20 min · C - Compress with bandage · E - Elevate above heart level.
            </p>
          </div>
        </div>
      )}

      {/* 4-Step Interactive Storyboard Grid */}
      <div className={`rice-cards-grid view-${activeStepTab.toLowerCase()}`}>
        {/* ================= STEP 1: REST ================= */}
        {(activeStepTab === 'ALL' || activeStepTab === 'R') && (
          <div className="rice-card rest-card">
            <div className="card-badge">
              <span className="rice-letter r">R</span>
              <div>
                <h4>REST</h4>
                <small>Offload all weight</small>
              </div>
            </div>

            <div className="card-visual-box">
              <svg viewBox="0 0 240 140" className="rice-svg">
                {/* Bed / Mat */}
                <rect x="15" y="105" width="210" height="18" rx="6" fill="#e3eee9" />
                {/* Soft Pillows */}
                <ellipse cx="50" cy="98" rx="28" ry="14" fill="#c3d5ce" stroke="#87a398" strokeWidth="1.5" />
                <ellipse cx="48" cy="90" rx="24" ry="12" fill="#f8faf9" stroke="#b0c5bc" strokeWidth="1.5" />
                
                {/* Person Lying Down Restfully */}
                <g className="resting-figure">
                  {/* Head on pillow */}
                  <circle cx="50" cy="80" r="15" fill="#deb095" />
                  <path d="M 38 74 Q 50 67 62 78" fill="#4d3222" />
                  {/* Torso with gentle breathing motion */}
                  <g className="breathing-torso">
                    <rect x="68" y="78" width="70" height="24" rx="10" fill="#589287" />
                    {/* Arms folded calmly across chest */}
                    <path d="M 76 84 Q 98 96 120 84" stroke="#deb095" strokeWidth="5.5" strokeLinecap="round" fill="none" />
                  </g>
                  {/* Legs resting flat */}
                  <rect x="130" y="82" width="75" height="18" rx="9" fill="#32506d" />
                  {/* Injured Ankle supported */}
                  <circle cx="200" cy="90" r="6" fill="#deb095" />
                </g>

                {/* Calming glow and no-load icon */}
                <g className="rest-icon-pill">
                  <rect x="75" y="15" width="90" height="22" rx="11" fill="#1b4d3e" />
                  <text x="120" y="29" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                    ZERO WEIGHT
                  </text>
                </g>
              </svg>
            </div>

            <p className="card-desc">
              Stop all movement immediately. Support the injured ankle or limb so muscles relax and cannot reinjure.
            </p>
          </div>
        )}

        {/* ================= STEP 2: ICE ================= */}
        {(activeStepTab === 'ALL' || activeStepTab === 'I') && (
          <div className="rice-card ice-card">
            <div className="card-badge">
              <span className="rice-letter i">I</span>
              <div>
                <h4>ICE</h4>
                <small>Cold compression</small>
              </div>
            </div>

            <div className="card-visual-box">
              <svg viewBox="0 0 240 140" className="rice-svg">
                <defs>
                  <linearGradient id="iceCubeGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#c5eaf8" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#75c2e6" stopOpacity="0.8" />
                  </linearGradient>
                </defs>

                {/* Cold Vapor Waves Rising */}
                <g className="frost-vapor-waves">
                  <path d="M 75 55 Q 82 32 75 15" stroke="#90d5f5" strokeWidth="2.5" strokeLinecap="round" fill="none" className="vapor v1" />
                  <path d="M 120 50 Q 128 26 118 10" stroke="#90d5f5" strokeWidth="3" strokeLinecap="round" fill="none" className="vapor v2" />
                  <path d="M 165 58 Q 158 35 168 18" stroke="#90d5f5" strokeWidth="2.5" strokeLinecap="round" fill="none" className="vapor v3" />
                </g>

                {/* 3D Stacked Crystalline Ice Cubes */}
                <g className="ice-cubes-stack">
                  {/* Ice Cube 1 (Bottom Left) */}
                  <g transform="translate(65, 70)">
                    <polygon points="24,0 48,10 24,20 0,10" fill="#daf2fc" stroke="#68b4db" strokeWidth="1.5" />
                    <polygon points="0,10 24,20 24,48 0,38" fill="#91d2f0" stroke="#68b4db" strokeWidth="1.5" />
                    <polygon points="24,20 48,10 48,38 24,48" fill="#68b4db" stroke="#509ec4" strokeWidth="1.5" />
                  </g>

                  {/* Ice Cube 2 (Bottom Right) */}
                  <g transform="translate(115, 70)">
                    <polygon points="24,0 48,10 24,20 0,10" fill="#daf2fc" stroke="#68b4db" strokeWidth="1.5" />
                    <polygon points="0,10 24,20 24,48 0,38" fill="#91d2f0" stroke="#68b4db" strokeWidth="1.5" />
                    <polygon points="24,20 48,10 48,38 24,48" fill="#68b4db" stroke="#509ec4" strokeWidth="1.5" />
                  </g>

                  {/* Ice Cube 3 (Stacked on Top) */}
                  <g transform="translate(90, 38)">
                    <polygon points="24,0 48,10 24,20 0,10" fill="#ffffff" stroke="#68b4db" strokeWidth="1.5" />
                    <polygon points="0,10 24,20 24,48 0,38" fill="#b0e0f5" stroke="#68b4db" strokeWidth="1.5" />
                    <polygon points="24,20 48,10 48,38 24,48" fill="#80c6e8" stroke="#509ec4" strokeWidth="1.5" />
                  </g>
                </g>

                {/* 15-20 Min Active Pulse Badge */}
                <g className="ice-timer-pill">
                  <rect x="65" y="118" width="110" height="20" rx="10" fill="#1e5f7a" />
                  <text x="120" y="131" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                    ❄️ {iceTimer} MIN (USE TOWEL)
                  </text>
                </g>
              </svg>
            </div>

            <p className="card-desc">
              Apply ice wrapped in a damp cloth for 15–20 minutes every 2–3 hours. Never put raw ice directly against skin.
            </p>
          </div>
        )}

        {/* ================= STEP 3: COMPRESS (WELL-STRUCTURED LEG + CLEAN MEDICAL BANDAGES) ================= */}
        {(activeStepTab === 'ALL' || activeStepTab === 'C') && (
          <div className="rice-card compress-card">
            <div className="card-badge">
              <span className="rice-letter c">C</span>
              <div>
                <h4>COMPRESS</h4>
                <small>Clean Figure-8 Elastic Wrap</small>
              </div>
            </div>

            <div className="card-visual-box">
              <svg viewBox="0 0 280 160" className="rice-svg">
                <defs>
                  <linearGradient id="legSkinTone" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f5d4be" />
                    <stop offset="100%" stopColor="#dba587" />
                  </linearGradient>
                  <linearGradient id="crepeBandageGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#faf5ec" />
                    <stop offset="50%" stopColor="#efe5d5" />
                    <stop offset="100%" stopColor="#dfd1bd" />
                  </linearGradient>
                  <filter id="crepeShadow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#4a3728" floodOpacity="0.15" />
                  </filter>
                </defs>

                {/* ANATOMICAL LOWER LEG, ANKLE & FOOT STRUCTURE */}
                <g className="anatomical-foot-leg">
                  {/* Leg Contour: Calf -> Shin -> Ankle Malleolus -> Calcaneus Heel -> Instep -> Toes */}
                  <path
                    d="M 68 15
                       C 68 45, 64 68, 62 90
                       C 60 106, 68 122, 90 126
                       C 118 130, 155 132, 195 125
                       C 215 121, 230 115, 235 105
                       C 238 98, 230 92, 218 90
                       C 192 86, 172 82, 148 76
                       C 126 70, 115 58, 114 35
                       L 114 15
                       Z"
                    fill="url(#legSkinTone)"
                    stroke="#a66e51"
                    strokeWidth="2.5"
                  />

                  {/* Ankle Lateral Malleolus Bone (Well-defined bump) */}
                  <ellipse cx="94" cy="98" rx="8" ry="10" fill="#e8ba9f" stroke="#b07a5e" strokeWidth="1.5" />

                  {/* Toes & Toenails (Exposed to monitor circulation) */}
                  <g className="exposed-toes">
                    {/* Big Toe */}
                    <path d="M 218 90 C 235 90, 240 102, 232 108 C 224 112, 215 112, 205 110" fill="#f5d4be" stroke="#a66e51" strokeWidth="1.5" />
                    <ellipse cx="228" cy="98" rx="3.5" ry="2" fill="#fff" opacity="0.6" />
                    {/* Pink circulation dot */}
                    <circle cx="228" cy="103" r="3" fill="#f43f5e" opacity="0.75" />
                  </g>
                </g>

                {/* CLEAN MEDICAL-GRADE CREPE BANDAGE WRAPPING (Structured Layers with 50% Overlap) */}
                <g className="clean-crepe-bandage-assembly" filter="url(#crepeShadow)">
                  {/* Layer 1: Ball of Foot Anchor Wrap */}
                  <path
                    d="M 172 82
                       L 210 90
                       C 212 98, 206 116, 195 122
                       L 165 118
                       Z"
                    fill="url(#crepeBandageGrad)"
                    stroke="#8c7a65"
                    strokeWidth="1.8"
                  />
                  <line x1="174" y1="88" x2="204" y2="96" stroke="#b53f3f" strokeWidth="1" strokeDasharray="3 2" opacity="0.6" />

                  {/* Layer 2: Instep Wrap */}
                  <path
                    d="M 140 76
                       L 182 86
                       L 170 124
                       L 132 118
                       Z"
                    fill="url(#crepeBandageGrad)"
                    stroke="#8c7a65"
                    strokeWidth="1.8"
                  />

                  {/* Layer 3: Figure-8 Ankle Joint Cross Wrap */}
                  <path
                    d="M 85 92
                       C 105 84, 135 88, 155 102
                       L 142 122
                       C 120 108, 98 108, 80 115
                       Z"
                    fill="url(#crepeBandageGrad)"
                    stroke="#8c7a65"
                    strokeWidth="2"
                  />
                  {/* Figure-8 crossover line */}
                  <path d="M 98 90 L 148 116" stroke="#1b4d3e" strokeWidth="1.5" strokeDasharray="3 2" />

                  {/* Layer 4: Heel Cup & Lower Shin Spiral */}
                  <path
                    d="M 64 88
                       C 68 84, 95 80, 118 78
                       L 116 98
                       C 95 100, 75 104, 65 112
                       Z"
                    fill="url(#crepeBandageGrad)"
                    stroke="#8c7a65"
                    strokeWidth="1.8"
                  />

                  {/* Layer 5: Lower Calf Spiral (50% overlap) */}
                  <path
                    d="M 63 60
                       L 116 54
                       L 116 75
                       L 64 80
                       Z"
                    fill="url(#crepeBandageGrad)"
                    stroke="#8c7a65"
                    strokeWidth="1.8"
                  />

                  {/* Layer 6: Upper Calf Spiral */}
                  <path
                    d="M 65 34
                       L 115 30
                       L 116 52
                       L 64 56
                       Z"
                    fill="url(#crepeBandageGrad)"
                    stroke="#8c7a65"
                    strokeWidth="1.8"
                  />

                  {/* Silver Elastic Fastener Clips */}
                  <rect x="85" y="32" width="12" height="6" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
                  <rect x="85" y="44" width="12" height="6" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />

                  {/* Unrolling Cylindrical Bandage Roll */}
                  <g className="unrolling-roll-widget" transform="translate(122, 14)">
                    <ellipse cx="14" cy="18" rx="8" ry="14" fill="#faf5ec" stroke="#786650" strokeWidth="2" />
                    <ellipse cx="14" cy="18" rx="4" ry="7" fill="#dfd1bd" />
                    <path d="M 14 4 C 8 4, 0 10, -8 18" stroke="#faf5ec" strokeWidth="8" fill="none" />
                  </g>
                </g>

                {/* CLINICAL GUIDELINES CALLOUTS */}
                {/* 1. Toes exposed circulation check */}
                <g className="circulation-check-marker">
                  <line x1="228" y1="92" x2="228" y2="60" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="2 2" />
                  <rect x="180" y="42" width="95" height="18" rx="4" fill="#0284c7" />
                  <text x="227" y="54" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff">
                    TOES EXPOSED (WARM/PINK)
                  </text>
                </g>

                {/* 2. Snug wrap badge */}
                <rect x="55" y="138" width="170" height="18" rx="9" fill="#173f3a" />
                <text x="140" y="150" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">
                  SNUG FIGURE-8 · 50% OVERLAP
                </text>
              </svg>
            </div>

            <p className="card-desc">
              Wrap an elastic bandage smoothly in a clean figure-8 pattern, overlapping by 50%. Keep toes exposed to monitor circulation.
            </p>
          </div>
        )}

        {/* ================= STEP 4: ELEVATE (HIGHLY RECOGNIZABLE HUMAN LEG + FLUFFY PILLOWS + HEART GUIDELINE) ================= */}
        {(activeStepTab === 'ALL' || activeStepTab === 'E') && (
          <div className="rice-card elevate-card">
            <div className="card-badge">
              <span className="rice-letter e">E</span>
              <div>
                <h4>ELEVATE</h4>
                <small>Above heart level on pillows</small>
              </div>
            </div>

            <div className="card-visual-box">
              <svg viewBox="0 0 280 160" className="rice-svg">
                <defs>
                  <linearGradient id="pillowGrad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#475569" />
                    <stop offset="100%" stopColor="#334155" />
                  </linearGradient>
                  <linearGradient id="pillowGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#94a3b8" />
                    <stop offset="100%" stopColor="#64748b" />
                  </linearGradient>
                  <linearGradient id="pillowGrad3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f8fafc" />
                    <stop offset="100%" stopColor="#e2e8f0" />
                  </linearGradient>
                  <filter id="softPillowShadow" x="-10%" y="-10%" width="120%" height="130%">
                    <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.2" />
                  </filter>
                </defs>

                {/* Ground / Bed Surface */}
                <rect x="10" y="145" width="260" height="12" rx="4" fill="#cbd5e1" opacity="0.6" />

                {/* 3 REALISTIC FLUFFY STACKED BED PILLOWS (Under Calf & Heel) */}
                <g className="realistic-pillow-stack" filter="url(#softPillowShadow)" transform="translate(145, 62)">
                  {/* Pillow 1: Base Firm Foundation Pillow */}
                  <g className="pillow-base">
                    <path
                      d="M 10 75
                         C 10 65, 30 62, 60 62
                         C 90 62, 115 65, 115 75
                         C 115 85, 90 88, 60 88
                         C 30 88, 10 85, 10 75
                         Z"
                      fill="url(#pillowGrad1)"
                      stroke="#1e293b"
                      strokeWidth="1.5"
                    />
                  </g>

                  {/* Pillow 2: Middle Soft Pillow */}
                  <g className="pillow-middle">
                    <path
                      d="M 12 55
                         C 12 45, 32 42, 62 42
                         C 92 42, 112 45, 112 55
                         C 112 65, 92 68, 62 68
                         C 32 68, 12 65, 12 55
                         Z"
                      fill="url(#pillowGrad2)"
                      stroke="#475569"
                      strokeWidth="1.5"
                    />
                  </g>

                  {/* Pillow 3: Top Fluffy Plush Quilted Pillow with indent */}
                  <g className="pillow-top">
                    <path
                      d="M 15 35
                         C 15 24, 30 20, 50 25
                         C 65 29, 85 24, 108 35
                         C 108 46, 88 50, 60 50
                         C 32 50, 15 46, 15 35
                         Z"
                      fill="url(#pillowGrad3)"
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                    />
                    {/* Pillow center indentation crease under heel */}
                    <path d="M 45 28 Q 60 36 75 29" stroke="#cbd5e1" strokeWidth="2" fill="none" />
                  </g>
                </g>

                {/* UNMISTAKABLE HUMAN LEG ELEVATED ON PILLOWS */}
                <g className="anatomical-elevated-leg">
                  {/* Patient Torso / Hip lying on left */}
                  <path d="M 10 128 C 25 125, 45 128, 55 138 L 10 142 Z" fill="#334155" />

                  {/* Thigh extending diagonally upward */}
                  <path
                    d="M 38 135
                       L 85 105
                       L 100 118
                       L 48 142
                       Z"
                    fill="#1e293b"
                  />

                  {/* Natural Knee Bend (~25° flexion) */}
                  <path
                    d="M 85 105
                       C 95 98, 108 100, 115 106
                       L 108 124
                       C 98 120, 92 118, 85 116
                       Z"
                    fill="#1e293b"
                  />

                  {/* Muscular Calf resting gracefully onto top pillow */}
                  <path
                    d="M 108 104
                       C 125 94, 152 82, 178 72
                       L 185 88
                       C 158 98, 132 112, 115 120
                       Z"
                    fill="#f5d4be"
                    stroke="#a66e51"
                    strokeWidth="1.8"
                  />

                  {/* Bandaged Ankle resting atop pillows */}
                  <g transform="translate(178, 62)">
                    <rect x="0" y="8" width="28" height="22" rx="4" fill="#faf5ec" stroke="#8c7a65" strokeWidth="1.8" />
                    <line x1="6" y1="8" x2="22" y2="30" stroke="#b53f3f" strokeWidth="1" strokeDasharray="2 2" />
                  </g>

                  {/* Elevated Foot pointing upright (Clear Heel, Instep, and Toes) */}
                  <g className="elevated-foot-anatomy" transform="translate(202, 45)">
                    {/* Calcaneus Heel resting in pillow depression */}
                    <path
                      d="M 0 25
                         C 12 30, 24 24, 25 14
                         L 24 -4
                         C 20 -12, 10 -14, 2 -8
                         C -4 -2, -2 15, 0 25
                         Z"
                      fill="#f5d4be"
                      stroke="#a66e51"
                      strokeWidth="2"
                    />
                    {/* Upright Toes pointing to ceiling */}
                    <ellipse cx="14" cy="-10" rx="6" ry="4" fill="#f5d4be" stroke="#a66e51" strokeWidth="1.5" />
                    <circle cx="16" cy="-10" r="1.5" fill="#f43f5e" opacity="0.6" />
                  </g>
                </g>

                {/* HEART LEVEL REFERENCE HORIZONTAL GUIDELINE */}
                <g className="heart-level-reference">
                  <line x1="20" y1="130" x2="260" y2="130" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="4 3" />
                  <rect x="18" y="118" width="84" height="16" rx="4" fill="#fee2e2" stroke="#fca5a5" strokeWidth="1" />
                  <text x="60" y="129" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#dc2626">
                    ❤️ HEART LEVEL
                  </text>
                </g>

                {/* ELEVATION HEIGHT ARROW & FLUID DRAINAGE PARTICLES */}
                <g className="elevation-height-arrow">
                  <line x1="248" y1="126" x2="248" y2="45" stroke="#16a34a" strokeWidth="2" />
                  <polygon points="243,47 253,47 248,38" fill="#16a34a" />
                  <rect x="188" y="18" width="85" height="16" rx="4" fill="#16a34a" />
                  <text x="230" y="29" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff">
                    ↑ ABOVE HEART
                  </text>
                </g>

                {/* Animated Gravity Drainage Arrows (Downhill fluid flow toward heart) */}
                <g className="edema-drainage-stream">
                  <path d="M 205 60 Q 165 85 125 105" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="4 3" fill="none" className="drain-stream" />
                  <polygon points="122,106 130,102 128,110" fill="#0284c7" />
                  <text x="160" y="118" fontSize="7" fontWeight="700" fill="#0284c7">
                    DRAINS EDEMA ➔
                  </text>
                </g>
              </svg>
            </div>

            <p className="card-desc">
              Prop the injured ankle securely on pillows so it rests 15–20 cm above heart level. Gravity rapidly drains fluid and edema.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// 4. 1ST DEGREE BURN ANIMATION (Clean "One by One" Step-by-Step Experience)
// ============================================================================
export function FirstDegreeBurnAnimation() {
  const [step, setStep] = useState<number>(1) // 1, 2, 3, 4, 5, 6
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false)

  // Auto-play timer (if user explicitly chooses to auto-advance through steps)
  useEffect(() => {
    if (!isAutoPlaying) return
    const interval = setInterval(() => {
      setStep((prev) => (prev >= 6 ? 1 : prev + 1))
    }, 3200)
    return () => clearInterval(interval)
  }, [isAutoPlaying])

  const stepMeta = [
    {
      num: 1,
      title: 'STEP 1 OF 6 — STOP THE BURNING',
      subtitle: 'Immediately remove the hand or limb from the heat source to stop further thermal penetration.',
      doText: 'Stop the burning immediately',
      doDetail: 'Pull the hand away at once. Small flames and radiant heat waves quickly dissipate.',
      dontText: "Don't continue touching heat",
      dontDetail: 'Leaving skin in contact with the hot surface allows heat to damage deeper tissue layers.',
    },
    {
      num: 2,
      title: 'STEP 2 OF 6 — COOL THE BURN (20 MINUTES)',
      subtitle: 'Run cool, clean tap water continuously over the burned skin for 20 minutes.',
      doText: 'Cool under running water (20 min)',
      doDetail: 'Gentle running water rapidly draws heat out of the skin and relieves acute throbbing pain.',
      dontText: "Don't use ice or ice water",
      dontDetail: 'Ice causes severe vasoconstriction, hypothermia, and secondary frostbite tissue necrosis.',
    },
    {
      num: 3,
      title: 'STEP 3 OF 6 — APPLY ALOE VERA OR PETROLEUM JELLY',
      subtitle: 'Apply a soothing layer of pure aloe vera gel or fragrance-free petroleum jelly.',
      doText: 'Apply Aloe Vera or Petroleum Jelly',
      doDetail: 'Keeps the superficial epidermis hydrated, restores moisture barrier, and calms stinging.',
      dontText: "Don't use home remedies (butter, oil, toothpaste)",
      dontDetail: 'Butter, ghee, oils, and toothpaste trap heat in the skin and introduce bacterial infection.',
    },
    {
      num: 4,
      title: 'STEP 4 OF 6 — COVER WITH A STERILE DRESSING',
      subtitle: 'Gently wrap a clean, sterile non-stick gauze dressing loosely over the burn.',
      doText: 'Cover with a sterile dressing',
      doDetail: 'Protects fragile skin from friction and airborne contaminants without sticking to the wound.',
      dontText: "Don't use dirty cloth or fibrous materials",
      dontDetail: 'Dirty rags, cotton wool, or fluffy cloths introduce pathogens and stick painfully to skin.',
    },
    {
      num: 5,
      title: 'STEP 5 OF 6 — TAKE PAIN RELIEVER IF PERSISTENT PAIN',
      subtitle: 'Take over-the-counter paracetamol or ibuprofen if pain persists. Never scratch the burn.',
      doText: 'Take a pain reliever if needed',
      doDetail: 'Eases pain and systemic discomfort safely while the epidermis heals over 3–5 days.',
      dontText: "Don't scratch or rub the burn",
      dontDetail: 'Scratching peels away protective skin layers, causing scarring and bacterial entry.',
    },
    {
      num: 6,
      title: 'STEP 6 OF 6 — MONITOR HEALING (3–6 DAYS)',
      subtitle: 'Superficial 1st-degree burns heal naturally in 3 to 6 days. Watch for infection signs.',
      doText: 'Clean skin heals in 3–6 days (No scars)',
      doDetail: 'Epidermal skin restores completely without scarring. Keep protected and gently moisturized.',
      dontText: 'Watch for signs of infection (pus, fever)',
      dontDetail: 'If the burn becomes hot, swollen, produces pus, or red streaks spread, seek medical evaluation.',
    },
  ]

  const currentMeta = stepMeta[step - 1]

  return (
    <div className="burn-step-by-step-box">
      {/* Step Tabs Navigation */}
      <div className="stepper-tab-bar">
        <div className="stepper-pills">
          {stepMeta.map((s) => (
            <button
              key={s.num}
              type="button"
              className={`step-pill-btn ${step === s.num ? 'active' : ''}`}
              onClick={() => { setStep(s.num); setIsAutoPlaying(false) }}
            >
              <span className="step-num">{s.num}</span>
              <span className="step-label">
                {s.num === 1 ? 'Stop Heat' : s.num === 2 ? 'Cool Water' : s.num === 3 ? 'Aloe Vera' : s.num === 4 ? 'Sterile Wrap' : s.num === 5 ? 'Pain Relief' : 'Healed Skin'}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`btn-auto-toggle ${isAutoPlaying ? 'playing' : ''}`}
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          title="Auto-advance through all 6 steps"
        >
          {isAutoPlaying ? '⏸ Pause Auto-play' : '▶ Auto-play Steps'}
        </button>
      </div>

      {/* Step Header Banner */}
      <div className="step-header-banner">
        <div className="header-badge-row">
          <span className="step-count-kicker">STEP {step} OF 6</span>
          <h3>{currentMeta.title}</h3>
        </div>
        <p>{currentMeta.subtitle}</p>
      </div>

      {/* Side-by-Side DO vs DON'T Cards for THIS SPECIFIC STEP */}
      <div className="step-cards-row">
        {/* ================= LEFT (GREEN DO) ================= */}
        <div className="step-card do-card">
          <div className="card-top-tag green">
            <span className="tag-icon">✅</span>
            <strong>DO (CORRECT FIRST AID)</strong>
          </div>

          <div className="card-svg-stage green-stage">
            <svg viewBox="0 0 260 160" className="burn-canvas-svg">
              <defs>
                <linearGradient id="skinToneHandClean" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f7d4c1" />
                  <stop offset="100%" stopColor="#dca589" />
                </linearGradient>
                <linearGradient id="hotPanGradClean" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>
                <linearGradient id="waterFlowGradClean" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.75" />
                </linearGradient>
              </defs>

              <line x1="10" y1="140" x2="250" y2="140" stroke="#a7c8be" strokeWidth="2" />

              {/* STEP 1 DO: Hand pulls away immediately, flames and heat disappear */}
              {step === 1 && (
                <g>
                  {/* Hot Pan on right */}
                  <g transform="translate(150, 100)">
                    <rect x="0" y="20" width="75" height="18" rx="4" fill="url(#hotPanGradClean)" />
                    <rect x="75" y="25" width="22" height="6" rx="2" fill="#0f172a" />
                    <ellipse cx="38" cy="22" rx="32" ry="6" fill="#f97316" fillOpacity="0.4" />
                    {/* Disappearing flame */}
                    <path d="M 32 18 Q 38 6 44 18" fill="#f97316" className="fade-flame" />
                    <path d="M 34 8 Q 38 0 34 -6" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" fill="none" className="fade-heat-wave" />
                  </g>

                  {/* IDENTICAL HAND: Safely pulled back to left */}
                  <g transform="translate(30, 15)" className="hand-pulled-away">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="url(#skinToneHandClean)"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="1.8" />
                    <ellipse cx="82" cy="112" rx="12" ry="7" fill="#f43f5e" fillOpacity="0.45" stroke="#e11d48" strokeWidth="1.5" />
                  </g>

                  {/* Pull away action indicator */}
                  <path d="M 125 90 L 85 90" stroke="#16a34a" strokeWidth="2.5" strokeDasharray="3 2" />
                  <polygon points="85,86 78,90 85,94" fill="#16a34a" />
                  <rect x="75" y="65" width="85" height="18" rx="4" fill="#16a34a" />
                  <text x="117" y="77" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff">
                    PULL AWAY FAST
                  </text>
                </g>
              )}

              {/* STEP 2 DO: Cool running water continuously flowing from tap */}
              {step === 2 && (
                <g>
                  {/* Tap fixture */}
                  <g transform="translate(100, 12)">
                    <rect x="0" y="0" width="16" height="22" rx="3" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
                    <path d="M 8 22 L 8 36 L 22 36 L 22 45" fill="none" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
                    <rect x="18" y="42" width="8" height="5" rx="1.5" fill="#475569" />
                  </g>

                  {/* Continuous Running Water Stream */}
                  <rect x="120" y="58" width="10" height="58" rx="4" fill="url(#waterFlowGradClean)" className="running-water-flow" />
                  <ellipse cx="125" cy="114" rx="16" ry="4" fill="#38bdf8" fillOpacity="0.4" />
                  <circle cx="112" cy="108" r="2.5" fill="#38bdf8" className="splash s1" />
                  <circle cx="138" cy="106" r="2.5" fill="#38bdf8" className="splash s2" />

                  {/* IDENTICAL HAND under water */}
                  <g transform="translate(45, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="url(#skinToneHandClean)"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="1.8" />
                    <ellipse cx="80" cy="112" rx="12" ry="7" fill="#38bdf8" fillOpacity="0.4" stroke="#0284c7" strokeWidth="1.5" />
                  </g>

                  <rect x="15" y="15" width="76" height="20" rx="10" fill="#0284c7" />
                  <text x="53" y="28" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff">
                    ⏱️ 20 MIN WATER
                  </text>
                </g>
              )}

              {/* STEP 3 DO: Aloe Vera Gel tube applied gently */}
              {step === 3 && (
                <g>
                  {/* IDENTICAL HAND */}
                  <g transform="translate(45, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="url(#skinToneHandClean)"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="1.8" />
                    <ellipse cx="80" cy="112" rx="12" ry="7" fill="#86efac" fillOpacity="0.45" stroke="#22c55e" strokeWidth="1.5" />
                    <ellipse cx="80" cy="110" rx="5" ry="3" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1" />
                    <circle cx="95" cy="105" r="2" fill="#22c55e" />
                  </g>

                  {/* Aloe Vera Tube */}
                  <g transform="translate(130, 46)" className="gel-tube-widget">
                    <path d="M 0 0 L 48 -18 L 60 12 L 12 30 Z" fill="#22c55e" stroke="#15803d" strokeWidth="1.8" />
                    <polygon points="-6,2 -1,0 2,8 -3,10" fill="#15803d" />
                    <text x="30" y="8" transform="rotate(-20, 30, 8)" fontSize="6.5" fontWeight="900" fill="#ffffff">
                      ALOE VERA
                    </text>
                    <circle cx="-5" cy="12" r="3" fill="#86efac" stroke="#16a34a" strokeWidth="1" />
                  </g>
                </g>
              )}

              {/* STEP 4 DO: Sterile dressing wraps gently */}
              {step === 4 && (
                <g>
                  {/* IDENTICAL HAND */}
                  <g transform="translate(45, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="url(#skinToneHandClean)"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="1.8" />

                    {/* Sterile Dressing Wrapped */}
                    <g className="sterile-dressing-wrap">
                      <rect x="66" y="98" width="30" height="28" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.8" />
                      <line x1="74" y1="98" x2="74" y2="126" stroke="#e2e8f0" strokeWidth="1" />
                      <line x1="84" y1="98" x2="84" y2="126" stroke="#e2e8f0" strokeWidth="1" />
                    </g>
                  </g>

                  {/* Clean Cross Badge */}
                  <g transform="translate(165, 30)">
                    <circle cx="16" cy="16" r="16" fill="#16a34a" />
                    <rect x="13" y="7" width="6" height="18" fill="#ffffff" rx="1.5" />
                    <rect x="7" y="13" width="18" height="6" fill="#ffffff" rx="1.5" />
                  </g>
                  <rect x="140" y="70" width="85" height="18" rx="4" fill="#f0fdf4" stroke="#86efac" strokeWidth="1" />
                  <text x="182" y="82" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#166534">
                    STERILE NON-STICK
                  </text>
                </g>
              )}

              {/* STEP 5 DO: Pain reliever tablet drops into hand */}
              {step === 5 && (
                <g>
                  {/* IDENTICAL HAND */}
                  <g transform="translate(45, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="url(#skinToneHandClean)"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="1.8" />
                    <ellipse cx="80" cy="112" rx="12" ry="7" fill="#f43f5e" fillOpacity="0.25" stroke="#e11d48" strokeWidth="1" />
                    <ellipse cx="108" cy="115" rx="5" ry="3.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
                  </g>

                  {/* Medicine Bottle */}
                  <g transform="translate(135, 28)">
                    <rect x="10" y="10" width="30" height="42" rx="4" fill="#ea580c" stroke="#9a3412" strokeWidth="1.5" />
                    <rect x="14" y="2" width="22" height="8" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                    <text x="25" y="34" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#ffffff">
                      Rx
                    </text>
                    <ellipse cx="18" cy="68" rx="5" ry="3.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" className="pill-dropping" />
                  </g>
                </g>
              )}

              {/* STEP 6 DO: Healed skin with gentle blush and checkmark */}
              {step === 6 && (
                <g>
                  {/* Clean Healed Hand */}
                  <g transform="translate(45, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="url(#skinToneHandClean)"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="url(#skinToneHandClean)" stroke="#945a3a" strokeWidth="1.8" />
                    <ellipse cx="80" cy="112" rx="10" ry="6" fill="#fbcfe8" fillOpacity="0.35" />
                  </g>

                  {/* Growing Green Checkmark Badge */}
                  <g transform="translate(150, 36)" className="checkmark-growing">
                    <circle cx="22" cy="22" r="22" fill="#16a34a" />
                    <path d="M 12 22 L 18 28 L 32 14" fill="none" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                  <rect x="135" y="88" width="102" height="18" rx="4" fill="#f0fdf4" stroke="#86efac" strokeWidth="1" />
                  <text x="186" y="100" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#166534">
                    HEALED · NO SCARS
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="card-bottom-banner green">
            <strong>{currentMeta.doText}</strong>
            <p>{currentMeta.doDetail}</p>
          </div>
        </div>

        {/* ================= RIGHT (RED DON'T) ================= */}
        <div className="step-card dont-card">
          <div className="card-top-tag red">
            <span className="tag-icon">❌</span>
            <strong>DON'T (AVOID THIS MISTAKE)</strong>
          </div>

          <div className="card-svg-stage red-stage">
            <svg viewBox="0 0 260 160" className="burn-canvas-svg">
              <defs>
                <linearGradient id="iceCubeDonutClean" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#bae6fd" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
              </defs>

              <line x1="10" y1="140" x2="250" y2="140" stroke="#fca5a5" strokeWidth="2" />

              {/* STEP 1 DON'T: Hand remains touching hot pan with warning cross */}
              {step === 1 && (
                <g>
                  {/* Hot Pan */}
                  <g transform="translate(110, 100)">
                    <rect x="0" y="20" width="75" height="18" rx="4" fill="#1e293b" />
                    <rect x="75" y="25" width="22" height="6" rx="2" fill="#0f172a" />
                    <path d="M 20 18 Q 25 2 30 18" fill="#ef4444" className="sizzle-flame" />
                    <path d="M 40 18 Q 45 -2 50 18" fill="#ea580c" className="sizzle-flame" />
                  </g>

                  {/* IDENTICAL HAND still touching hot pan */}
                  <g transform="translate(65, 15)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="#f7d4c1"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="#f7d4c1" stroke="#945a3a" strokeWidth="1.8" />
                    <ellipse cx="100" cy="118" rx="14" ry="7" fill="#dc2626" fillOpacity="0.75" />
                  </g>

                  {/* Red Warning Cross */}
                  <g transform="translate(150, 60)" className="large-red-x-stamp">
                    <circle cx="16" cy="16" r="18" fill="#ef4444" className="red-x-pulse" />
                    <line x1="8" y1="8" x2="24" y2="24" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
                    <line x1="24" y1="8" x2="8" y2="24" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
                  </g>
                </g>
              )}

              {/* STEP 2 DON'T: Ice cube dropped directly on burn */}
              {step === 2 && (
                <g>
                  {/* IDENTICAL HAND */}
                  <g transform="translate(45, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="#f7d4c1"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="#f7d4c1" stroke="#945a3a" strokeWidth="1.8" />
                    <ellipse cx="80" cy="112" rx="14" ry="8" fill="#dc2626" stroke="#b91c1c" strokeWidth="1.5" />

                    {/* Ice cube on burn */}
                    <g transform="translate(68, 88)" className="ice-cube-drop">
                      <rect x="0" y="0" width="24" height="24" rx="3" fill="url(#iceCubeDonutClean)" stroke="#0284c7" strokeWidth="1.5" />
                      <line x1="0" y1="8" x2="24" y2="8" stroke="#ffffff" strokeWidth="1" opacity="0.6" />
                      <line x1="16" y1="0" x2="16" y2="24" stroke="#ffffff" strokeWidth="1" opacity="0.6" />
                    </g>
                  </g>

                  {/* Red X Stamp */}
                  <g transform="translate(130, 40)" className="large-red-x-stamp">
                    <circle cx="26" cy="26" r="24" fill="#dc2626" className="red-x-pulse" />
                    <line x1="15" y1="15" x2="37" y2="37" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                    <line x1="37" y1="15" x2="15" y2="37" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                  </g>
                </g>
              )}

              {/* STEP 3 DON'T: Butter, oil, toothpaste remedies */}
              {step === 3 && (
                <g>
                  {/* IDENTICAL HAND */}
                  <g transform="translate(25, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="#f7d4c1"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="#f7d4c1" stroke="#945a3a" strokeWidth="1.8" />
                    <ellipse cx="80" cy="112" rx="12" ry="7" fill="#dc2626" />
                  </g>

                  <g transform="translate(125, 45)" className="home-remedy r1">
                    <rect x="0" y="8" width="30" height="16" rx="3" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.2" />
                    <text x="15" y="19" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#854d0e">BUTTER</text>
                  </g>
                  <g transform="translate(165, 38)" className="home-remedy r2">
                    <rect x="0" y="10" width="18" height="26" rx="3" fill="#fbbf24" stroke="#d97706" strokeWidth="1.2" />
                    <text x="9" y="24" textAnchor="middle" fontSize="6" fontWeight="800" fill="#78350f">OIL</text>
                  </g>
                  <g transform="translate(190, 65)" className="home-remedy r3">
                    <path d="M 0 0 L 32 -10 L 36 8 L 4 18 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.2" />
                    <text x="18" y="6" transform="rotate(-15, 18, 6)" fontSize="5.5" fontWeight="800" fill="#ffffff">PASTE</text>
                  </g>

                  <g transform="translate(150, 52)" className="large-red-x-stamp">
                    <circle cx="22" cy="22" r="22" fill="#dc2626" className="red-x-pulse" />
                    <line x1="12" y1="12" x2="32" y2="32" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
                    <line x1="32" y1="12" x2="12" y2="32" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
                  </g>
                </g>
              )}

              {/* STEP 4 DON'T: Dirty cloth rag with bacteria */}
              {step === 4 && (
                <g>
                  {/* IDENTICAL HAND */}
                  <g transform="translate(45, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="#f7d4c1"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="#f7d4c1" stroke="#945a3a" strokeWidth="1.8" />

                    {/* Dirty Rag Wrap */}
                    <g className="dirty-rag-wrap">
                      <rect x="62" y="96" width="36" height="32" rx="4" fill="#a16207" fillOpacity="0.8" stroke="#713f12" strokeWidth="2" />
                      <circle cx="72" cy="106" r="3" fill="#451a03" />
                      <circle cx="85" cy="118" r="4" fill="#451a03" />
                    </g>
                  </g>

                  <g transform="translate(135, 45)" className="large-red-x-stamp">
                    <circle cx="24" cy="24" r="24" fill="#dc2626" className="red-x-pulse" />
                    <line x1="14" y1="14" x2="34" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                    <line x1="34" y1="14" x2="14" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                  </g>
                </g>
              )}

              {/* STEP 5 DON'T: Scratching the burn with fingernails */}
              {step === 5 && (
                <g>
                  {/* IDENTICAL HAND */}
                  <g transform="translate(45, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="#f7d4c1"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="#f7d4c1" stroke="#945a3a" strokeWidth="1.8" />
                    <ellipse cx="80" cy="112" rx="14" ry="8" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
                    <line x1="72" y1="108" x2="88" y2="114" stroke="#ffffff" strokeWidth="1.5" />
                    <line x1="74" y1="112" x2="90" y2="118" stroke="#ffffff" strokeWidth="1.5" />
                  </g>

                  {/* Sharp scratching fingers */}
                  <g transform="translate(110, 72)" className="scratching-fingers">
                    <path d="M 0 0 L 15 25 L 22 20 L 8 -5 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="1.8" />
                    <polygon points="15,25 18,30 22,20" fill="#ffffff" stroke="#945a3a" strokeWidth="1.2" />
                  </g>

                  <g transform="translate(140, 40)" className="large-red-x-stamp">
                    <circle cx="24" cy="24" r="24" fill="#dc2626" className="red-x-pulse" />
                    <line x1="14" y1="14" x2="34" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                    <line x1="34" y1="14" x2="14" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                  </g>
                </g>
              )}

              {/* STEP 6 DON'T: Infected burn with pus and warning cross */}
              {step === 6 && (
                <g>
                  {/* IDENTICAL HAND */}
                  <g transform="translate(45, 18)">
                    <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                    <path
                      d="M 45 106
                         C 65 102, 85 100, 105 102
                         C 120 104, 130 110, 126 122
                         C 118 128, 95 128, 50 128
                         Z"
                      fill="#f7d4c1"
                      stroke="#945a3a"
                      strokeWidth="2"
                    />
                    <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="#f7d4c1" stroke="#945a3a" strokeWidth="1.8" />
                    {/* Swollen infected burn area */}
                    <ellipse cx="80" cy="112" rx="16" ry="9" fill="#dc2626" stroke="#b91c1c" strokeWidth="2" />
                    {/* Spreading red streaks */}
                    <path d="M 75 103 Q 70 94 65 92" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" fill="none" />
                    <path d="M 85 103 Q 92 92 98 90" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" fill="none" />
                    {/* Yellow pus droplet */}
                    <circle cx="80" cy="112" r="4.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
                  </g>

                  {/* Warning Red X Badge */}
                  <g transform="translate(145, 36)" className="large-red-x-stamp">
                    <circle cx="24" cy="24" r="24" fill="#dc2626" className="red-x-pulse" />
                    <line x1="14" y1="14" x2="34" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                    <line x1="34" y1="14" x2="14" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                  </g>
                  <rect x="125" y="90" width="118" height="18" rx="4" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1" />
                  <text x="184" y="102" textAnchor="middle" fontSize="7" fontWeight="800" fill="#991b1b">
                    INFECTION RISK · SEE DOCTOR
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="card-bottom-banner red">
            <strong>{currentMeta.dontText}</strong>
            <p>{currentMeta.dontDetail}</p>
          </div>
        </div>
      </div>

      {/* Stepper Bottom Controls Bar */}
      <div className="stepper-bottom-controls">
        <button
          type="button"
          className="btn-step-prev"
          disabled={step <= 1}
          onClick={() => { setStep((prev) => Math.max(1, prev - 1)); setIsAutoPlaying(false) }}
        >
          &larr; Previous Step
        </button>

        <div className="step-dots-indicator">
          {[1, 2, 3, 4, 5, 6].map((s) => (
            <span
              key={s}
              className={`dot ${step === s ? 'active' : ''} ${step > s ? 'completed' : ''}`}
              onClick={() => { setStep(s); setIsAutoPlaying(false) }}
              title={`Jump to Step ${s}`}
            />
          ))}
        </div>

        <button
          type="button"
          className="btn-step-next"
          onClick={() => {
            if (step < 6) {
              setStep((prev) => prev + 1)
            } else {
              setStep(1)
            }
            setIsAutoPlaying(false)
          }}
        >
          {step < 6 ? `Next: Step ${step + 1} →` : '↺ Restart Step 1'}
        </button>
      </div>
    </div>
  )
}

// ============================================================================
// 5. 2ND DEGREE BURN ANIMATION (COOL, REMOVE TIGHT ITEMS, PROTECT BLISTERS, PAINKILLER + CALL AMBULANCE 102)
// ============================================================================
export function SecondDegreeBurnAnimation() {
  const [step, setStep] = useState<number>(1) // 1: COOL, 2: REMOVE TIGHT ITEMS, 3: PROTECT BLISTERS, 4: USE PAINKILLER
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false)

  useEffect(() => {
    if (!isAutoPlaying) return
    const interval = setInterval(() => {
      setStep((prev) => (prev >= 4 ? 1 : prev + 1))
    }, 3400)
    return () => clearInterval(interval)
  }, [isAutoPlaying])

  const stepMeta = [
    {
      num: 1,
      title: 'STEP 1 OF 4 — COOL (15–20 MIN RUNNING WATER)',
      subtitle: 'Run cool, clean tap water gently over the blistered skin for 15 to 20 minutes to halt deep thermal injury.',
      doText: 'Cool under gentle running water',
      doDetail: 'Rapidly draws heat out of deep dermis layers and calms acute throbbing pain safely.',
      dontText: "Don't apply ice or freezing water",
      dontDetail: 'Ice causes severe vasoconstriction, deep hypothermia, and irreversible tissue frostbite necrosis.',
    },
    {
      num: 2,
      title: 'STEP 2 OF 4 — REMOVE TIGHT ITEMS IMMEDIATELY',
      subtitle: 'Quickly remove rings, watches, bracelets, and tight sleeves before edema (swelling) cuts off circulation.',
      doText: 'Remove rings & tight items now',
      doDetail: 'Slide off constricting jewelry immediately before swelling begins, safeguarding blood circulation.',
      dontText: "Don't wait for swelling to develop",
      dontDetail: 'Swelling turns tight rings and bands into dangerous tourniquets, risking amputations from lost blood flow.',
    },
    {
      num: 3,
      title: 'STEP 3 OF 4 — PROTECT THE BLISTERS (NEVER POP)',
      subtitle: 'Keep all fluid-filled blisters intact. The blister roof is the body’s sterile biological dressing.',
      doText: 'Protect blisters with loose sterile wrap',
      doDetail: 'Cover very loosely with a sterile non-stick bandage or clean cling film to keep airborne bacteria out.',
      dontText: "Don't pop, burst, or peel blisters",
      dontDetail: 'Popping blisters exposes raw dermal nerve endings to agonizing pain and life-threatening sepsis infections.',
    },
    {
      num: 4,
      title: 'STEP 4 OF 4 — USE PAIN KILLER & ELEVATE',
      subtitle: 'Take over-the-counter paracetamol or ibuprofen to control pain and elevate the limb to reduce throbbing.',
      doText: 'Take pain killer (Paracetamol / Ibuprofen)',
      doDetail: 'Safely controls throbbing pain and inflammation while keeping the burned limb gently elevated.',
      dontText: "Don't apply toothpaste, butter, or home remedies",
      dontDetail: 'Butter, ghee, toothpaste, and raw eggs trap heat and introduce severe bacterial contamination.',
    },
  ]

  const currentMeta = stepMeta[step - 1]

  return (
    <div className="second-degree-burn-wrapper">
      {/* Left Column: Interactive 4-Step Stepper */}
      <div className="second-degree-main-col">
        {/* Stepper Tabs Bar */}
        <div className="stepper-tab-bar">
          <div className="stepper-pills">
            {stepMeta.map((s) => (
              <button
                key={s.num}
                type="button"
                className={`step-pill-btn ${step === s.num ? 'active' : ''}`}
                onClick={() => { setStep(s.num); setIsAutoPlaying(false) }}
              >
                <span className="step-num">{s.num}</span>
                <span className="step-label">
                  {s.num === 1 ? '1. COOL' : s.num === 2 ? '2. REMOVE TIGHT ITEMS' : s.num === 3 ? '3. PROTECT BLISTERS' : '4. USE PAIN KILLER'}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`btn-auto-toggle ${isAutoPlaying ? 'playing' : ''}`}
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            title="Auto-advance through all 4 steps"
          >
            {isAutoPlaying ? '⏸ Pause' : '▶ Auto-play'}
          </button>
        </div>

        {/* Step Header Banner */}
        <div className="step-header-banner">
          <div className="header-badge-row">
            <span className="step-count-kicker amber">STEP {step} OF 4</span>
            <h3>{currentMeta.title}</h3>
          </div>
          <p>{currentMeta.subtitle}</p>
        </div>

        {/* Side-by-Side DO vs DON'T Cards */}
        <div className="step-cards-row">
          {/* ================= LEFT (GREEN DO) ================= */}
          <div className="step-card do-card">
            <div className="card-top-tag green">
              <span className="tag-icon">✅</span>
              <strong>DO (CORRECT FIRST AID)</strong>
            </div>

            <div className="card-svg-stage green-stage">
              <svg viewBox="0 0 260 160" className="burn-canvas-svg">
                <defs>
                  <linearGradient id="skinTone2ndClean" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f7d4c1" />
                    <stop offset="100%" stopColor="#dca589" />
                  </linearGradient>
                  <linearGradient id="blisterFluidGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fef08a" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#fde047" stopOpacity="0.5" />
                  </linearGradient>
                  <linearGradient id="waterFlow2nd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#0284c7" stopOpacity="0.75" />
                  </linearGradient>
                </defs>

                <line x1="10" y1="140" x2="250" y2="140" stroke="#a7c8be" strokeWidth="2" />

                {/* STEP 1 DO: COOL (Tap water gently flowing over blistered hand) */}
                {step === 1 && (
                  <g>
                    {/* Tap */}
                    <g transform="translate(100, 10)">
                      <rect x="0" y="0" width="16" height="22" rx="3" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
                      <path d="M 8 22 L 8 36 L 22 36 L 22 45" fill="none" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
                      <rect x="18" y="42" width="8" height="5" rx="1.5" fill="#475569" />
                    </g>
                    {/* Running water */}
                    <rect x="120" y="56" width="10" height="60" rx="4" fill="url(#waterFlow2nd)" className="running-water-flow" />
                    <ellipse cx="125" cy="115" rx="16" ry="4" fill="#38bdf8" fillOpacity="0.4" />
                    <circle cx="112" cy="108" r="2.5" fill="#38bdf8" className="splash s1" />
                    <circle cx="138" cy="106" r="2.5" fill="#38bdf8" className="splash s2" />

                    {/* Hand with prominent 2nd degree fluid blisters */}
                    <g transform="translate(45, 18)">
                      <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinTone2ndClean)" stroke="#945a3a" strokeWidth="2" />
                      <path
                        d="M 45 106
                           C 65 102, 85 100, 105 102
                           C 120 104, 130 110, 126 122
                           C 118 128, 95 128, 50 128
                           Z"
                        fill="url(#skinTone2ndClean)"
                        stroke="#945a3a"
                        strokeWidth="2"
                      />
                      <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="url(#skinTone2ndClean)" stroke="#945a3a" strokeWidth="1.8" />
                      {/* Moist red base */}
                      <ellipse cx="80" cy="112" rx="14" ry="8" fill="#f43f5e" fillOpacity="0.4" stroke="#e11d48" strokeWidth="1.2" />
                      {/* Fluid Blister Domes */}
                      <ellipse cx="76" cy="110" rx="6" ry="4" fill="url(#blisterFluidGrad)" stroke="#eab308" strokeWidth="1.2" />
                      <ellipse cx="85" cy="113" rx="4.5" ry="3" fill="url(#blisterFluidGrad)" stroke="#eab308" strokeWidth="1" />
                      <circle cx="75" cy="109" r="1.2" fill="#ffffff" />
                    </g>
                    <rect x="15" y="15" width="76" height="20" rx="10" fill="#0284c7" />
                    <text x="53" y="28" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#ffffff">
                      ⏱️ COOL 15–20 MIN
                    </text>
                  </g>
                )}

                {/* STEP 2 DO: REMOVE TIGHT ITEMS (Ring sliding off smoothly before swelling) */}
                {step === 2 && (
                  <g>
                    {/* Hand with finger and ring sliding off */}
                    <g transform="translate(45, 18)">
                      <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinTone2ndClean)" stroke="#945a3a" strokeWidth="2" />
                      <path
                        d="M 45 106
                           C 65 102, 85 100, 105 102
                           C 120 104, 130 110, 126 122
                           C 118 128, 95 128, 50 128
                           Z"
                        fill="url(#skinTone2ndClean)"
                        stroke="#945a3a"
                        strokeWidth="2"
                      />
                      {/* Index finger pointing right */}
                      <path d="M 60 98 Q 80 84 94 88 Q 88 104 65 104" fill="url(#skinTone2ndClean)" stroke="#945a3a" strokeWidth="1.8" />
                      {/* Blister on hand */}
                      <ellipse cx="78" cy="114" rx="10" ry="6" fill="#f43f5e" fillOpacity="0.4" stroke="#e11d48" strokeWidth="1" />
                      <ellipse cx="78" cy="112" rx="5" ry="3" fill="url(#blisterFluidGrad)" stroke="#eab308" strokeWidth="1" />

                      {/* Gold ring being pulled off towards right */}
                      <g transform="translate(108, 82)">
                        <ellipse cx="0" cy="5" rx="5" ry="9" fill="none" stroke="#f59e0b" strokeWidth="3" />
                        <ellipse cx="0" cy="5" rx="2" ry="6" fill="#fef08a" opacity="0.6" />
                      </g>
                    </g>

                    {/* Arrow showing removal motion */}
                    <path d="M 140 100 L 165 100" stroke="#16a34a" strokeWidth="2.5" strokeDasharray="3 2" />
                    <polygon points="165,96 172,100 165,104" fill="#16a34a" />
                    <rect x="130" y="65" width="95" height="18" rx="4" fill="#16a34a" />
                    <text x="177" y="77" textAnchor="middle" fontSize="7" fontWeight="800" fill="#ffffff">
                      REMOVE RINGS NOW
                    </text>
                  </g>
                )}

                {/* STEP 3 DO: PROTECT THE BLISTERS (Loose sterile wrap covering intact blisters) */}
                {step === 3 && (
                  <g>
                    {/* Hand with intact blisters */}
                    <g transform="translate(45, 18)">
                      <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinTone2ndClean)" stroke="#945a3a" strokeWidth="2" />
                      <path
                        d="M 45 106
                           C 65 102, 85 100, 105 102
                           C 120 104, 130 110, 126 122
                           C 118 128, 95 128, 50 128
                           Z"
                        fill="url(#skinTone2ndClean)"
                        stroke="#945a3a"
                        strokeWidth="2"
                      />
                      <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="url(#skinTone2ndClean)" stroke="#945a3a" strokeWidth="1.8" />
                      {/* Protected Blisters */}
                      <ellipse cx="80" cy="112" rx="14" ry="8" fill="#f43f5e" fillOpacity="0.3" stroke="#e11d48" strokeWidth="1" />
                      <ellipse cx="76" cy="110" rx="6" ry="4" fill="url(#blisterFluidGrad)" stroke="#eab308" strokeWidth="1.2" />
                      <ellipse cx="85" cy="113" rx="4.5" ry="3" fill="url(#blisterFluidGrad)" stroke="#eab308" strokeWidth="1" />

                      {/* Loose non-stick sterile dressing floating gently over */}
                      <g className="sterile-dressing-wrap">
                        <rect x="62" y="96" width="38" height="32" rx="5" fill="#ffffff" fillOpacity="0.85" stroke="#0ea5e9" strokeWidth="1.8" strokeDasharray="4 2" />
                        <line x1="72" y1="96" x2="72" y2="128" stroke="#e0f2fe" strokeWidth="1" />
                        <line x1="84" y1="96" x2="84" y2="128" stroke="#e0f2fe" strokeWidth="1" />
                      </g>
                    </g>

                    {/* Shield Icon Badge */}
                    <g transform="translate(160, 26)">
                      <path d="M 16 4 L 30 10 L 30 22 C 30 30, 16 36, 16 36 C 16 36, 2 30, 2 22 L 2 10 Z" fill="#16a34a" />
                      <path d="M 10 18 L 14 22 L 22 14" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                    <rect x="132" y="68" width="105" height="18" rx="4" fill="#f0fdf4" stroke="#86efac" strokeWidth="1" />
                    <text x="184" y="80" textAnchor="middle" fontSize="7" fontWeight="800" fill="#166534">
                      KEEP BLISTERS INTACT
                    </text>
                  </g>
                )}

                {/* STEP 4 DO: USE PAIN KILLER (OTC Medicine bottle & tablet) */}
                {step === 4 && (
                  <g>
                    {/* Hand gently elevated */}
                    <g transform="translate(40, 12)">
                      <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="url(#skinTone2ndClean)" stroke="#945a3a" strokeWidth="2" />
                      <path
                        d="M 45 106
                           C 65 102, 85 100, 105 102
                           C 120 104, 130 110, 126 122
                           C 118 128, 95 128, 50 128
                           Z"
                        fill="url(#skinTone2ndClean)"
                        stroke="#945a3a"
                        strokeWidth="2"
                      />
                      <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="url(#skinTone2ndClean)" stroke="#945a3a" strokeWidth="1.8" />
                      <ellipse cx="80" cy="112" rx="12" ry="7" fill="#f43f5e" fillOpacity="0.3" stroke="#e11d48" strokeWidth="1" />
                      {/* Medicine pill drops into hand */}
                      <ellipse cx="108" cy="115" rx="5" ry="3.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
                    </g>

                    {/* Medicine bottle */}
                    <g transform="translate(135, 26)">
                      <rect x="10" y="10" width="32" height="44" rx="4" fill="#0284c7" stroke="#0369a1" strokeWidth="1.5" />
                      <rect x="14" y="2" width="24" height="8" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                      <text x="26" y="30" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#ffffff">
                        PARACETAMOL
                      </text>
                      <text x="26" y="42" textAnchor="middle" fontSize="6" fontWeight="700" fill="#bae6fd">
                        500mg
                      </text>
                      <ellipse cx="18" cy="72" rx="5" ry="3.5" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" className="pill-dropping" />
                    </g>
                    <rect x="125" y="85" width="112" height="18" rx="4" fill="#f0fdf4" stroke="#86efac" strokeWidth="1" />
                    <text x="181" y="97" textAnchor="middle" fontSize="7" fontWeight="800" fill="#166534">
                      SAFE PAIN RELIEF
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <div className="card-bottom-banner green">
              <strong>{currentMeta.doText}</strong>
              <p>{currentMeta.doDetail}</p>
            </div>
          </div>

          {/* ================= RIGHT (RED DON'T) ================= */}
          <div className="step-card dont-card">
            <div className="card-top-tag red">
              <span className="tag-icon">❌</span>
              <strong>DON'T (AVOID THIS MISTAKE)</strong>
            </div>

            <div className="card-svg-stage red-stage">
              <svg viewBox="0 0 260 160" className="burn-canvas-svg">
                <defs>
                  <linearGradient id="iceCube2ndClean" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#bae6fd" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>

                <line x1="10" y1="140" x2="250" y2="140" stroke="#fca5a5" strokeWidth="2" />

                {/* STEP 1 DON'T: ICE ON BLISTER */}
                {step === 1 && (
                  <g>
                    <g transform="translate(45, 18)">
                      <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                      <path
                        d="M 45 106
                           C 65 102, 85 100, 105 102
                           C 120 104, 130 110, 126 122
                           C 118 128, 95 128, 50 128
                           Z"
                        fill="#f7d4c1"
                        stroke="#945a3a"
                        strokeWidth="2"
                      />
                      <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="#f7d4c1" stroke="#945a3a" strokeWidth="1.8" />
                      <ellipse cx="80" cy="112" rx="14" ry="8" fill="#dc2626" stroke="#b91c1c" strokeWidth="1.5" />

                      {/* Ice cube on burn */}
                      <g transform="translate(68, 88)" className="ice-cube-drop">
                        <rect x="0" y="0" width="24" height="24" rx="3" fill="url(#iceCube2ndClean)" stroke="#0284c7" strokeWidth="1.5" />
                        <line x1="0" y1="8" x2="24" y2="8" stroke="#ffffff" strokeWidth="1" opacity="0.6" />
                        <line x1="16" y1="0" x2="16" y2="24" stroke="#ffffff" strokeWidth="1" opacity="0.6" />
                      </g>
                    </g>

                    <g transform="translate(130, 40)" className="large-red-x-stamp">
                      <circle cx="26" cy="26" r="24" fill="#dc2626" className="red-x-pulse" />
                      <line x1="15" y1="15" x2="37" y2="37" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                      <line x1="37" y1="15" x2="15" y2="37" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                    </g>
                  </g>
                )}

                {/* STEP 2 DON'T: TIGHT RING CONSTRICTING SWOLLEN FINGER */}
                {step === 2 && (
                  <g>
                    <g transform="translate(45, 18)">
                      <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                      {/* Swollen hand silhouette */}
                      <path
                        d="M 45 104
                           C 65 98, 88 96, 110 98
                           C 128 102, 136 114, 130 126
                           C 120 134, 95 134, 50 132
                           Z"
                        fill="#fca5a5"
                        stroke="#dc2626"
                        strokeWidth="2.5"
                      />
                      {/* Swollen purplish finger with stuck ring digging in */}
                      <path d="M 60 98 Q 80 82 100 86 Q 92 108 65 106" fill="#f87171" stroke="#dc2626" strokeWidth="2" />
                      {/* Tight ring cutting into swollen finger */}
                      <g transform="translate(76, 84)">
                        <ellipse cx="0" cy="8" rx="3.5" ry="9" fill="#713f12" stroke="#b45309" strokeWidth="3" />
                        {/* Red constriction lines */}
                        <line x1="-3" y1="3" x2="3" y2="3" stroke="#991b1b" strokeWidth="2" />
                        <line x1="-3" y1="13" x2="3" y2="13" stroke="#991b1b" strokeWidth="2" />
                      </g>
                    </g>

                    <g transform="translate(140, 36)" className="large-red-x-stamp">
                      <circle cx="24" cy="24" r="24" fill="#dc2626" className="red-x-pulse" />
                      <line x1="14" y1="14" x2="34" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                      <line x1="34" y1="14" x2="14" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                    </g>
                    <rect x="115" y="90" width="135" height="18" rx="4" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1" />
                    <text x="182" y="102" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#991b1b">
                      CONSTRICTION CUTS BLOOD
                    </text>
                  </g>
                )}

                {/* STEP 3 DON'T: POPPING BLISTERS WITH NEEDLE */}
                {step === 3 && (
                  <g>
                    <g transform="translate(45, 18)">
                      <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                      <path
                        d="M 45 106
                           C 65 102, 85 100, 105 102
                           C 120 104, 130 110, 126 122
                           C 118 128, 95 128, 50 128
                           Z"
                        fill="#f7d4c1"
                        stroke="#945a3a"
                        strokeWidth="2"
                      />
                      <path d="M 60 98 Q 78 84 86 92 Q 78 104 65 104" fill="#f7d4c1" stroke="#945a3a" strokeWidth="1.8" />
                      {/* Burst blister with raw dermis */}
                      <ellipse cx="80" cy="112" rx="14" ry="8" fill="#dc2626" stroke="#b91c1c" strokeWidth="2" />
                      <path d="M 72 108 L 78 114 L 88 110" stroke="#fef08a" strokeWidth="2" fill="none" />
                      {/* Sharp needle piercing blister */}
                      <g transform="translate(100, 95)" className="scratching-fingers">
                        <line x1="0" y1="0" x2="-22" y2="14" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
                        <polygon points="-22,14 -16,10 -18,16" fill="#475569" />
                      </g>
                    </g>

                    <g transform="translate(140, 36)" className="large-red-x-stamp">
                      <circle cx="24" cy="24" r="24" fill="#dc2626" className="red-x-pulse" />
                      <line x1="14" y1="14" x2="34" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                      <line x1="34" y1="14" x2="14" y2="34" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                    </g>
                    <rect x="120" y="90" width="128" height="18" rx="4" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1" />
                    <text x="184" y="102" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#991b1b">
                      NEVER BURST BLISTERS
                    </text>
                  </g>
                )}

                {/* STEP 4 DON'T: TOOTHPASTE & BUTTER ON BLISTERS */}
                {step === 4 && (
                  <g>
                    <g transform="translate(25, 18)">
                      <path d="M 5 110 L 45 106 L 50 128 L 5 132 Z" fill="#f7d4c1" stroke="#945a3a" strokeWidth="2" />
                      <path
                        d="M 45 106
                           C 65 102, 85 100, 105 102
                           C 120 104, 130 110, 126 122
                           C 118 128, 95 128, 50 128
                           Z"
                        fill="#f7d4c1"
                        stroke="#945a3a"
                        strokeWidth="2"
                      />
                      <ellipse cx="80" cy="112" rx="14" ry="8" fill="#dc2626" />
                    </g>

                    <g transform="translate(125, 45)" className="home-remedy r1">
                      <rect x="0" y="8" width="30" height="16" rx="3" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.2" />
                      <text x="15" y="19" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#854d0e">BUTTER</text>
                    </g>
                    <g transform="translate(165, 38)" className="home-remedy r2">
                      <rect x="0" y="10" width="18" height="26" rx="3" fill="#fbbf24" stroke="#d97706" strokeWidth="1.2" />
                      <text x="9" y="24" textAnchor="middle" fontSize="6" fontWeight="800" fill="#78350f">GHEE</text>
                    </g>
                    <g transform="translate(190, 65)" className="home-remedy r3">
                      <path d="M 0 0 L 32 -10 L 36 8 L 4 18 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.2" />
                      <text x="18" y="6" transform="rotate(-15, 18, 6)" fontSize="5.5" fontWeight="800" fill="#ffffff">PASTE</text>
                    </g>

                    <g transform="translate(150, 52)" className="large-red-x-stamp">
                      <circle cx="22" cy="22" r="22" fill="#dc2626" className="red-x-pulse" />
                      <line x1="12" y1="12" x2="32" y2="32" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
                      <line x1="32" y1="12" x2="12" y2="32" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
                    </g>
                  </g>
                )}
              </svg>
            </div>

            <div className="card-bottom-banner red">
              <strong>{currentMeta.dontText}</strong>
              <p>{currentMeta.dontDetail}</p>
            </div>
          </div>
        </div>

        {/* Stepper Bottom Controls Bar */}
        <div className="stepper-bottom-controls">
          <button
            type="button"
            className="btn-step-prev"
            disabled={step <= 1}
            onClick={() => { setStep((prev) => Math.max(1, prev - 1)); setIsAutoPlaying(false) }}
          >
            &larr; Previous Step
          </button>

          <div className="step-dots-indicator">
            {[1, 2, 3, 4].map((s) => (
              <span
                key={s}
                className={`dot ${step === s ? 'active' : ''} ${step > s ? 'completed' : ''}`}
                onClick={() => { setStep(s); setIsAutoPlaying(false) }}
                title={`Jump to Step ${s}`}
              />
            ))}
          </div>

          <button
            type="button"
            className="btn-step-next"
            onClick={() => {
              if (step < 4) {
                setStep((prev) => prev + 1)
              } else {
                setStep(1)
              }
              setIsAutoPlaying(false)
            }}
          >
            {step < 4 ? `Next: Step ${step + 1} →` : '↺ Restart Step 1'}
          </button>
        </div>
      </div>

      {/* Right Column: User-Requested Red Call Ambulance 102 Box */}
      <div className="call-ambulance-102-box">
        <div className="ambulance-box-header">
          <div className="ambulance-siren-beacon">
            <span className="siren-pulse-ring" />
            <Icon name="alert" size={26} />
          </div>
          <div>
            <span className="ambulance-kicker">GOVERNMENT EMERGENCY TRANSPORT</span>
            <h3>CALL AMBULANCE 102</h3>
            <small>National Free Ambulance Service of India</small>
          </div>
        </div>

        <div className="ambulance-call-card">
          <a href="tel:102" className="btn-ambulance-102-primary">
            <span className="phone-icon-circle">📞</span>
            <div className="btn-ambulance-text">
              <strong>DIAL 102 (FREE)</strong>
              <span>Instant Ambulance Dispatch</span>
            </div>
          </a>

          <a href="tel:112" className="btn-ambulance-112-secondary">
            🚨 Dial 112 (All-in-One Emergency Helpline)
          </a>
        </div>

        <div className="ambulance-criteria-box">
          <h4>When 2nd Degree Burns Need Immediate Hospital Care:</h4>
          <ul>
            <li>⚠️ <strong>Blister size:</strong> Larger than 3 inches (size of the patient's palm).</li>
            <li>⚠️ <strong>Sensitive areas:</strong> Involves face, eyes, neck, hands, feet, groin, or major joints.</li>
            <li>⚠️ <strong>Circulation risk:</strong> Circumferential burn encircling an arm, leg, or torso.</li>
            <li>⚠️ <strong>High-risk patients:</strong> Infants, young children, or elderly individuals.</li>
            <li>⚠️ <strong>Infection signs:</strong> Spreading redness, pus oozing, or high fever.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// 6. 3RD DEGREE BURN ANIMATION (ANIMATED SPEEDING AMBULANCE & RUSH TO HOSPITAL)
// ============================================================================
export function ThirdDegreeBurnAnimation() {
  return (
    <div className="third-degree-burn-wrapper">
      {/* Massive Emergency Alert Header */}
      <div className="rush-hospital-alert-banner">
        <div className="alert-siren-flare">
          <span className="flare-ring f1" />
          <span className="flare-ring f2" />
          <Icon name="alert" size={36} />
        </div>
        <div className="rush-banner-copy">
          <span className="rush-kicker">CRITICAL LIFE-THREATENING EMERGENCY</span>
          <h2>🚨 RUSH TO HOSPITAL IMMEDIATELY</h2>
          <p>
            <strong>3rd Degree Full Thickness Burn:</strong> Destroys all skin layers down to subcutaneous fat, nerves, and muscle.
            Requires immediate emergency hospital trauma or specialized burn ICU admission.
          </p>
        </div>
      </div>

      {/* Speeding Ambulance Canvas */}
      <div className="ambulance-animation-canvas">
        <div className="speed-lines-wrap">
          <span className="speed-line sl1" />
          <span className="speed-line sl2" />
          <span className="speed-line sl3" />
          <span className="speed-line sl4" />
        </div>

        <svg viewBox="0 0 540 200" className="ambulance-speed-svg">
          <defs>
            <linearGradient id="roadNightGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="ambulanceChassisGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f1f5f9" />
            </linearGradient>
            <linearGradient id="headlightBeamGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="redBeaconGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
          </defs>

          {/* Road Surface */}
          <rect x="0" y="150" width="540" height="50" fill="url(#roadNightGrad)" />
          <line x1="0" y1="150" x2="540" y2="150" stroke="#475569" strokeWidth="2" />
          {/* Animated Speeding Dashed Centerlines */}
          <g className="animated-road-stripes">
            <line x1="0" y1="175" x2="540" y2="175" stroke="#facc15" strokeWidth="4" strokeDasharray="30 25" />
          </g>

          {/* Headlight beam shooting forward from front of ambulance */}
          <polygon points="370,126 535,90 535,160 370,138" fill="url(#headlightBeamGrad)" />

          {/* Speeding Ambulance Vehicle Group (Bobs up and down with vehicle suspension) */}
          <g className="ambulance-vehicle-group">
            {/* Shadow */}
            <ellipse cx="250" cy="155" rx="140" ry="8" fill="#020617" opacity="0.6" />

            {/* Van Body Main Shell */}
            <path
              d="M 120 145
                 L 120 70
                 C 120 62, 126 56, 134 56
                 L 300 56
                 L 340 85
                 L 375 95
                 C 382 98, 385 106, 385 114
                 L 385 145
                 Z"
              fill="url(#ambulanceChassisGrad)"
              stroke="#334155"
              strokeWidth="2.5"
            />

            {/* Red Bold Racing Emergency Stripe */}
            <polygon points="120,110 385,110 385,124 120,124" fill="#dc2626" />

            {/* Windshield */}
            <polygon points="302,62 338,88 302,88" fill="#38bdf8" fillOpacity="0.85" stroke="#0284c7" strokeWidth="1.5" />
            {/* Front Driver Side Window */}
            <polygon points="340,90 365,98 365,110 340,110" fill="#38bdf8" fillOpacity="0.7" stroke="#0284c7" strokeWidth="1.2" />
            {/* Patient Cabin Windows */}
            <rect x="140" y="66" width="45" height="28" rx="3" fill="#38bdf8" fillOpacity="0.5" stroke="#0284c7" strokeWidth="1.2" />
            <rect x="200" y="66" width="45" height="28" rx="3" fill="#38bdf8" fillOpacity="0.5" stroke="#0284c7" strokeWidth="1.2" />

            {/* Medical Red Cross Badge */}
            <g transform="translate(162, 117)">
              <circle cx="0" cy="0" r="10" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.5" />
              <rect x="-2" y="-7" width="4" height="14" fill="#dc2626" rx="1" />
              <rect x="-7" y="-2" width="14" height="4" fill="#dc2626" rx="1" />
            </g>

            {/* Bold AMBULANCE 102 Text */}
            <text x="250" y="122" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff" letterSpacing="0.08em">
              AMBULANCE 102
            </text>

            {/* Front Headlight Fixture */}
            <rect x="378" y="124" width="7" height="12" rx="2" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
            {/* Rear Taillight Fixture */}
            <rect x="119" y="112" width="4" height="18" rx="1.5" fill="#ef4444" />

            {/* Roof Emergency Light Bar Fixture */}
            <rect x="220" y="48" width="40" height="8" rx="2" fill="#334155" />
            {/* Left Red Flasher */}
            <rect x="222" y="42" width="16" height="8" rx="2" fill="url(#redBeaconGlow)" className="ambulance-siren-red" />
            {/* Right Blue Flasher */}
            <rect x="242" y="42" width="16" height="8" rx="2" fill="#2563eb" className="ambulance-siren-blue" />
            {/* Flashing Radiant Siren Light Waves */}
            <circle cx="230" cy="45" r="18" fill="#ef4444" fillOpacity="0.35" className="siren-radiant-wave-red" />
            <circle cx="250" cy="45" r="18" fill="#3b82f6" fillOpacity="0.35" className="siren-radiant-wave-blue" />

            {/* Rear Wheel Arch & Spinning Wheel */}
            <circle cx="170" cy="148" r="20" fill="#0f172a" />
            <g transform="translate(170, 148)" className="spinning-ambulance-wheel">
              <circle cx="0" cy="0" r="16" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
              <circle cx="0" cy="0" r="8" fill="#94a3b8" />
              <line x1="-8" y1="0" x2="8" y2="0" stroke="#ffffff" strokeWidth="1.5" />
              <line x1="0" y1="-8" x2="0" y2="8" stroke="#ffffff" strokeWidth="1.5" />
            </g>

            {/* Front Wheel Arch & Spinning Wheel */}
            <circle cx="330" cy="148" r="20" fill="#0f172a" />
            <g transform="translate(330, 148)" className="spinning-ambulance-wheel">
              <circle cx="0" cy="0" r="16" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
              <circle cx="0" cy="0" r="8" fill="#94a3b8" />
              <line x1="-8" y1="0" x2="8" y2="0" stroke="#ffffff" strokeWidth="1.5" />
              <line x1="0" y1="-8" x2="0" y2="8" stroke="#ffffff" strokeWidth="1.5" />
            </g>
          </g>
        </svg>
      </div>

      {/* Emergency Call Action Bar */}
      <div className="rush-action-strip">
        <div className="rush-call-buttons">
          <a href="tel:102" className="btn-rush-ambulance-102">
            <span className="btn-icon">🚑</span>
            <div>
              <strong>CALL AMBULANCE 102</strong>
              <small>Free National Ambulance Service (India)</small>
            </div>
          </a>

          <a href="tel:112" className="btn-rush-112-call">
            <span className="btn-icon">🚨</span>
            <div>
              <strong>DIAL 112 HELPLINE</strong>
              <small>Unified Police, Medical &amp; Trauma Support</small>
            </div>
          </a>
        </div>
      </div>

      {/* Critical On-Scene Life-Saving Rules */}
      <div className="third-degree-rules-grid">
        <div className="critical-rule-card dont">
          <div className="rule-card-header red">
            <span>❌</span>
            <strong>CRITICAL DON'TS (LIFE THREATS)</strong>
          </div>
          <ul>
            <li><strong>DO NOT apply water or ice:</strong> Cold water triggers severe hypothermia, cardiovascular collapse, and shock.</li>
            <li><strong>DO NOT remove stuck clothing:</strong> Pulling fabric torn into charred flesh rips open deep subcutaneous layers.</li>
            <li><strong>DO NOT apply ointments or butter:</strong> Introduces lethal pathogens and contaminates surgical debridement beds.</li>
            <li><strong>DO NOT give fluids orally:</strong> Deep burn patients face severe paralytic ileus and vomiting risks.</li>
          </ul>
        </div>

        <div className="critical-rule-card do">
          <div className="rule-card-header green">
            <span>✅</span>
            <strong>CRITICAL DOS (WHILE WAITING FOR 102)</strong>
          </div>
          <ul>
            <li><strong>Cover with clean dry sterile sheet:</strong> Loosely place a clean non-stick cloth to prevent infection and heat loss.</li>
            <li><strong>Elevate burned limbs:</strong> Raise burned arms or legs above heart level if feasible to reduce massive edema.</li>
            <li><strong>Keep patient warm:</strong> Wrap unburned body parts in a clean dry blanket to prevent fatal hypothermia.</li>
            <li><strong>Monitor breathing continuously:</strong> Check airway if burn occurred in an enclosed space with smoke inhalation.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}



