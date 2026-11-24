import { useEffect, useMemo, useState } from 'react'
import './App.css'

const DEMO_PRESETS = [
  {
    id: 'code',
    tabName: 'Terminal & Code',
    badge: 'Code & Shell',
    title: 'Extract from terminal buffers & code editors',
    lines: [
      { text: '# Robot localization and path planner', isComment: true },
      { text: 'import rclpy', isCode: true },
      { text: 'from nav2_simple_commander.robot_navigator import BasicNavigator', isCode: true },
      { text: 'navigator = BasicNavigator()', isCode: true },
      { text: 'navigator.waitUntilNav2Active(localizer="amcl")', isCode: true },
      { text: 'navigator.goToPose(goal_pose)', isCode: true },
    ],
  },
  {
    id: 'pdf',
    tabName: 'PDF Documents',
    badge: 'Uncopyable Docs',
    title: 'Extract from locked PDFs & presentation slides',
    lines: [
      { text: '# Research paper excerpt · Machine learning', isComment: true },
      { text: 'Loss(θ) = E_{(x,y)} [ -log P_θ(y | x) + λ D_{KL}(P_θ || P_{ref}) ]', isCode: true },
      { text: 'Throughput: 148 tokens/sec on modern hardware clusters', isCode: true },
      { text: 'Compression ratio: 93.3% across multi-head attention weights', isCode: true },
      { text: 'Benchmark accuracy: 91.8% on standard reasoning evaluation', isCode: true },
    ],
  },
  {
    id: 'matrix',
    tabName: 'QR & Barcode',
    badge: 'Barcode Scanner',
    title: 'Scan QR codes & barcodes displayed on your screen',
    lines: [
      { text: '# Onscreen QR code and barcode scanner', isComment: true },
      { text: 'FORMAT: QR_CODE (Version 4, 33x33)', isCode: true },
      { text: 'PAYLOAD: https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu', isCode: true },
      { text: 'CHECKSUM: Valid', isCode: true },
      { text: 'ACTION: Copied link to clipboard', isCode: true },
    ],
  },
]

const ZIGZAG_FEATURES = [
  {
    idx: '01',
    id: 'freeze',
    title: 'Screen Freeze & Word-by-Word Selection',
    desc: 'Hit the keyboard shortcut to pause your screen. Hover over detected words, drag across lines to select text, and copy directly from paused videos, slides, or protected PDFs.',
    bullets: [
      'Fast screen capture on modern Ubuntu under Wayland and X11',
      'Bounding boxes highlight words on hover just like macOS Live Text',
      'Select individual words or drag across multiple paragraphs with ease',
    ],
  },
  {
    idx: '02',
    id: 'privacy',
    title: '100% Offline & Private (Zero Data Uploaded)',
    desc: 'Everything runs completely on your machine using libtesseract5. Your screen pixels, documents, and credentials are never sent to external servers or cloud services.',
    bullets: [
      'Runs locally with no internet connection required',
      'Zero tracking, zero analytics, and zero cloud API calls',
      'Supports over 100 language packs installed locally',
    ],
  },
  {
    idx: '03',
    id: 'snip',
    title: 'Drag Box to Copy Instantly',
    desc: 'Need text from a specific area? Press Super+Shift+C, drag a box over any window or video, and the extracted text is copied to your clipboard immediately.',
    bullets: [
      'Drag-to-select region capture with crosshairs',
      'Preserves line breaks, indentation, and spaces',
      'Audio and notification confirmation on successful copy',
    ],
  },
  {
    idx: '04',
    id: 'qr',
    title: 'QR Code & Barcode Scanning',
    desc: 'Decode onscreen QR codes, authentication links, and barcodes with a single shortcut without reaching for your phone.',
    bullets: [
      'Scans QR codes, Data Matrix, and standard barcodes',
      'One click to copy link or open directly in your browser',
      'Works seamlessly over dark mode, video streams, and photos',
    ],
  },
]

const COMPARISON_ROWS = [
  {
    feature: 'Desktop freeze with live word hover highlights',
    liveText: 'Included (macOS Parity)',
    gnome: 'No (Pixel crop only)',
    tesseract: 'No (Raw CLI only)',
    normcap: 'No (Box only)',
  },
  {
    feature: '100% Offline execution & Zero Network calls',
    liveText: '100% On-Device',
    gnome: 'Offline',
    tesseract: 'Offline',
    normcap: 'Offline',
  },
  {
    feature: 'Interactive drag across multiple paragraphs',
    liveText: 'Included',
    gnome: 'No',
    tesseract: 'No',
    normcap: 'No',
  },
  {
    feature: 'Onscreen QR & Barcode matrix decoder',
    liveText: 'Included (Integrated)',
    gnome: 'No',
    tesseract: 'No (Needs zbar)',
    normcap: 'No',
  },
  {
    feature: 'System tray clip history with pinned items',
    liveText: 'Included (GNOME Applet)',
    gnome: 'No',
    tesseract: 'No',
    normcap: 'No',
  },
  {
    feature: 'Native Debian package (.deb) installer',
    liveText: 'Included (.deb)',
    gnome: 'Built-in (No OCR)',
    tesseract: 'Manual script',
    normcap: 'Flatpak/AppImage',
  },
]

const CLI_LIST = [
  { cmd: 'live-text-ocr live', desc: 'Launch interactive desktop freeze overlay', hotkey: 'Super+Shift+O' },
  { cmd: 'live-text-ocr capture', desc: 'Snip rectangular area directly to clipboard', hotkey: 'Super+Shift+C' },
  { cmd: 'live-text-ocr qr', desc: 'Scan onscreen QR code or optical barcode', hotkey: 'Super+Shift+Q' },
  { cmd: 'live-text-ocr history', desc: 'Open searchable clipboard clip history', hotkey: 'Super+Shift+H' },
  { cmd: 'live-text-ocr download-lang deu jpn', desc: 'Install offline neural language packs', hotkey: 'CLI' },
]

const TICKER_DATA = [
  'PAUSED YOUTUBE & VLC FRAMES',
  'DRM PROTECTED PDF PAPERS',
  'REMOTE DESKTOPS (ANYDESK / VNC)',
  'VS CODE & TERMINAL PANICS',
  'FIGMA & CANVAS UI PROTOTYPES',
  'DISCORD & SLACK SCREENSHOTS',
  'ZOOM & MEET PRESENTATIONS',
  'TIFF ARCHIVES & INVOICE SCANS',
]

// Real QR Code SVG visual component
function RealQRCodeVisual({ onScan }) {
  const [scanned, setScanned] = useState(false)
  const url = 'https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu'

  const handleScan = () => {
    setScanned(true)
    onScan(url)
    setTimeout(() => setScanned(false), 2400)
  }

  return (
    <div className="feature-exp-box qr-interactive-box">
      <div className="qr-viewport-frame">
        <div className={`qr-laser-line ${scanned ? 'scanning' : ''}`} />
        <svg className="real-qr-svg" viewBox="0 0 148 148" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="148" height="148" fill="#181818" rx="8" />
          {/* Top-Left Corner Finder */}
          <rect x="14" y="14" width="36" height="36" fill="#76B900" />
          <rect x="20" y="20" width="24" height="24" fill="#181818" />
          <rect x="26" y="26" width="12" height="12" fill="#76B900" />

          {/* Top-Right Corner Finder */}
          <rect x="98" y="14" width="36" height="36" fill="#76B900" />
          <rect x="104" y="20" width="24" height="24" fill="#181818" />
          <rect x="110" y="26" width="12" height="12" fill="#76B900" />

          {/* Bottom-Left Corner Finder */}
          <rect x="14" y="98" width="36" height="36" fill="#76B900" />
          <rect x="20" y="104" width="24" height="24" fill="#181818" />
          <rect x="26" y="110" width="12" height="12" fill="#76B900" />

          {/* Timing Patterns */}
          <rect x="56" y="18" width="6" height="6" fill="#FFFFFF" />
          <rect x="68" y="18" width="6" height="6" fill="#FFFFFF" />
          <rect x="80" y="18" width="6" height="6" fill="#FFFFFF" />
          <rect x="18" y="56" width="6" height="6" fill="#FFFFFF" />
          <rect x="18" y="68" width="6" height="6" fill="#FFFFFF" />
          <rect x="18" y="80" width="6" height="6" fill="#FFFFFF" />

          {/* Data Payload Modules */}
          <rect x="56" y="32" width="10" height="10" fill="#76B900" />
          <rect x="74" y="32" width="8" height="8" fill="#FFFFFF" />
          <rect x="86" y="36" width="6" height="6" fill="#76B900" />
          <rect x="56" y="48" width="8" height="8" fill="#FFFFFF" />
          <rect x="70" y="50" width="14" height="14" fill="#76B900" />
          <rect x="90" y="54" width="10" height="10" fill="#FFFFFF" />
          <rect x="110" y="58" width="8" height="8" fill="#76B900" />
          <rect x="124" y="52" width="10" height="10" fill="#FFFFFF" />

          <rect x="36" y="58" width="10" height="10" fill="#76B900" />
          <rect x="32" y="74" width="8" height="8" fill="#FFFFFF" />
          <rect x="46" y="70" width="12" height="12" fill="#76B900" />
          <rect x="64" y="72" width="8" height="8" fill="#FFFFFF" />
          <rect x="78" y="70" width="10" height="10" fill="#76B900" />
          <rect x="94" y="74" width="12" height="12" fill="#FFFFFF" />
          <rect x="112" y="72" width="16" height="16" fill="#76B900" />

          <rect x="56" y="90" width="12" height="12" fill="#FFFFFF" />
          <rect x="74" y="94" width="8" height="8" fill="#76B900" />
          <rect x="88" y="92" width="10" height="10" fill="#FFFFFF" />
          <rect x="104" y="96" width="8" height="8" fill="#76B900" />
          <rect x="120" y="90" width="12" height="12" fill="#FFFFFF" />

          <rect x="58" y="110" width="10" height="10" fill="#76B900" />
          <rect x="76" y="114" width="8" height="8" fill="#FFFFFF" />
          <rect x="92" y="112" width="12" height="12" fill="#76B900" />
          <rect x="110" y="118" width="10" height="10" fill="#FFFFFF" />
          <rect x="126" y="112" width="8" height="8" fill="#76B900" />

          <rect x="56" y="128" width="8" height="8" fill="#76B900" />
          <rect x="70" y="126" width="12" height="12" fill="#FFFFFF" />
          <rect x="88" y="130" width="10" height="10" fill="#76B900" />
          <rect x="106" y="126" width="14" height="14" fill="#FFFFFF" />
          <rect x="126" y="128" width="8" height="8" fill="#76B900" />
        </svg>

        <div className="finder-corner top-left" />
        <div className="finder-corner top-right" />
        <div className="finder-corner bottom-left" />
        <div className="finder-corner bottom-right" />
      </div>

      <div className="qr-action-panel">
        <button className="qr-scan-btn" onClick={handleScan}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <path d="M14 14h3M14 17h3M17 21h4M21 14v4M14 21h.01" />
          </svg>
          {scanned ? '✓ Decoded URL to Clipboard' : 'Scan Onscreen QR Code (Super+Shift+Q)'}
        </button>
        <div className="qr-decoded-result">
          <span className="decoded-label">Decoded Payload:</span>
          <code className="decoded-url">{url}</code>
        </div>
      </div>
    </div>
  )
}

// Interactive Screen Freeze Component
function ScreenFreezeExpVisual() {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const [selectedWords, setSelectedWords] = useState(new Set([0, 1, 2]))

  const words = [
    'Freeze', 'any', 'video', 'frame,', 'slide,', 'or', 'locked',
    'PDF', 'and', 'instantly', 'highlight', 'words', 'with', 'one', 'click.'
  ]

  const toggleWord = (i) => {
    setSelectedWords(prev => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  return (
    <div className="feature-exp-box freeze-exp-box">
      <div className="freeze-mock-desktop">
        <div className="desktop-window-bar">
          <span className="win-circle" />
          <span className="win-circle" />
          <span className="win-circle" />
          <span className="desktop-bar-title">Paused Video Frame // Wayland Portal</span>
        </div>
        <div className="desktop-screen-content">
          <div className="screen-freeze-badge">
            <span className="freeze-dot" /> SCREEN FROZEN (Super+Shift+O)
          </div>
          <p className="freeze-words-flow">
            {words.map((w, i) => (
              <span
                key={i}
                className={`exp-word-chip ${selectedWords.has(i) ? 'selected' : ''} ${hoveredIdx === i ? 'hovered' : ''}`}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => toggleWord(i)}
              >
                {w}
              </span>
            ))}
          </p>
        </div>
        <div className="freeze-instruction-bar">
          Hover to inspect word bounding boxes · Click words to select
        </div>
      </div>
    </div>
  )
}

// Interactive Region Snip Box Component
function RegionSnipExpVisual({ onCopy }) {
  const [snapped, setSnapped] = useState(false)
  const snippet = 'const ocr = await tesseract.recognize(roi);'

  const handleSnip = () => {
    setSnapped(true)
    onCopy(snippet)
    setTimeout(() => setSnapped(false), 2000)
  }

  return (
    <div className="feature-exp-box snip-exp-box">
      <div className="snip-target-canvas">
        <div className="snip-crosshair-h" />
        <div className="snip-crosshair-v" />
        <div className="snip-selection-rect">
          <div className="rect-tag">Snip ROI: 340x60px</div>
          <code className="rect-code">{snippet}</code>
          <div className="rect-handle nw" />
          <div className="rect-handle ne" />
          <div className="rect-handle sw" />
          <div className="rect-handle se" />
        </div>
      </div>
      <div className="snip-footer-action">
        <button className="snip-trigger-btn" onClick={handleSnip}>
          {snapped ? '✓ Copied Box to Clipboard!' : 'Snip Selection (Super+Shift+C)'}
        </button>
      </div>
    </div>
  )
}

// Local Offline Guarantee Visual Component
function LocalPrivacyExpVisual() {
  return (
    <div className="feature-exp-box privacy-exp-box">
      <div className="shield-graphic-wrap">
        <div className="shield-radar-pulse" />
        <div className="shield-icon-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 34, height: 34 }}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        </div>
      </div>
      <div className="privacy-audit-card">
        <div className="audit-metric-row">
          <span className="audit-title">Cloud Network Upload:</span>
          <span className="audit-val zero">0 Bytes Sent</span>
        </div>
        <div className="audit-metric-row">
          <span className="audit-title">OCR Inference:</span>
          <span className="audit-val">100% Local (libtesseract5)</span>
        </div>
        <div className="audit-metric-row">
          <span className="audit-title">RAM Security:</span>
          <span className="audit-val">Never Saved to Disk</span>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState(0)
  const currentPreset = DEMO_PRESETS[activeTab]

  const [selectedIds, setSelectedIds] = useState(new Set())
  const [isMouseDown, setIsMouseDown] = useState(false)
  const [laserActive, setLaserActive] = useState(true)

  const [toastMsg, setToastMsg] = useState(null)
  const [toastActive, setToastActive] = useState(false)

  const [arch, setArch] = useState('amd64')
  const [copiedCmd, setCopiedCmd] = useState(false)

  const debFilename = `live-text-ocr_1.0.1-1_${arch}.deb`
  const debUrl = `https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu/releases/download/v1.0.1/${debFilename}`
  const terminalCmd = `wget ${debUrl}\nsudo apt install ./${debFilename}`

  const showToast = (msg) => {
    setToastMsg(msg)
    setToastActive(true)
    setTimeout(() => setToastActive(false), 2200)
  }

  const words = useMemo(() => {
    const list = []
    currentPreset.lines.forEach((line, lineIdx) => {
      line.text.split(' ').forEach((w, wordIdx) => {
        list.push({
          id: `${activeTab}-${lineIdx}-${wordIdx}`,
          text: w,
          lineIdx,
          isComment: line.isComment,
        })
      })
    })
    return list
  }, [activeTab, currentPreset])

  useEffect(() => {
    setSelectedIds(new Set())
    setLaserActive(true)
    const t = setTimeout(() => setLaserActive(false), 1200)
    return () => clearTimeout(t)
  }, [activeTab])

  const handleWordDown = (id, e) => {
    e.preventDefault()
    setIsMouseDown(true)
    setSelectedIds((prev) => {
      const next = new Set(e.shiftKey ? prev : [])
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleWordEnter = (id) => {
    if (isMouseDown) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        next.add(id)
        return next
      })
    }
  }

  useEffect(() => {
    const onUp = () => setIsMouseDown(false)
    window.addEventListener('mouseup', onUp)
    return () => window.removeEventListener('mouseup', onUp)
  }, [])

  const selectedText = useMemo(() => {
    if (selectedIds.size === 0) return ''
    const byLine = {}
    words.forEach((w) => {
      if (selectedIds.has(w.id)) {
        if (!byLine[w.lineIdx]) byLine[w.lineIdx] = []
        byLine[w.lineIdx].push(w.text)
      }
    })
    return Object.keys(byLine)
      .sort((a, b) => Number(a) - Number(b))
      .map((k) => byLine[k].join(' '))
      .join('\n')
  }, [selectedIds, words])

  const handleCopySelection = () => {
    if (selectedText) {
      navigator.clipboard.writeText(selectedText)
      showToast(`COPIED [${selectedIds.size} WORDS] TO CLIPBOARD`)
    }
  }

  const handleCopyCmd = () => {
    navigator.clipboard.writeText(terminalCmd)
    setCopiedCmd(true)
    showToast('APT COMMAND COPIED TO CLIPBOARD')
    setTimeout(() => setCopiedCmd(false), 2000)
  }

  return (
    <div className="dl-shell">
      {/* Background Atmosphere */}
      <div className="dl-neural-bg">
        <div className="dl-circuit-glow-1" />
        <div className="dl-circuit-glow-2" />
        <div className="dl-grid-overlay" />
      </div>

      {/* Navigation Bar */}
      <header className="dl-navbar">
        <div className="container navbar-container">
          <a href="#" className="dl-brand">
            <div className="dl-brand-icon">T</div>
            <div className="dl-brand-meta">
              <span className="dl-brand-title">Live Text OCR</span>
              <span className="dl-brand-sub">FOR UBUNTU LINUX</span>
            </div>
          </a>

          <nav className="dl-nav-links">
            <a href="#simulator">Demo</a>
            <a href="#features">Features</a>
            <a href="#matrix">Comparison</a>
            <a href="#cli">Commands</a>
            <a href="#install" className="dl-nav-cta">Install .deb</a>
            <a
              href="https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu"
              target="_blank"
              rel="noreferrer"
            >
              GitHub ↗
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="dl-hero-section">
          <div className="container dl-hero-grid">
            <div className="dl-hero-text">
              <div className="dl-eyebrow-pill">
                <span>LOCAL OCR UTILITY</span>
                <span className="dl-eyebrow-code">Ubuntu 22.04 / 24.04</span>
              </div>

              <h1 className="dl-hero-h1">
                Select and copy <br />
                <span className="gradient-ai-text">any text on your screen.</span>
              </h1>

              <p className="dl-hero-desc">
                macOS Live Text experience built natively for Ubuntu. Freeze paused videos, PDFs, slides,
                and terminals — hover over detected words and copy them directly to your clipboard.
                Runs 100% locally on your machine with zero data uploaded.
              </p>

              {/* Hardware Hotkey Modules */}
              <div className="dl-hotkey-group">
                <div className="dl-hotkey-chip">
                  <div className="dl-hotkeys-row">
                    <kbd className="dl-keycap">Super</kbd>
                    <span className="dl-key-plus">+</span>
                    <kbd className="dl-keycap">Shift</kbd>
                    <span className="dl-key-plus">+</span>
                    <kbd className="dl-keycap accent">O</kbd>
                  </div>
                  <div className="dl-hotkey-info">
                    <span className="dl-hotkey-title">Interactive Overlay</span>
                    <span className="dl-hotkey-desc">Freeze screen & hover to select words</span>
                  </div>
                </div>

                <div className="dl-hotkey-chip">
                  <div className="dl-hotkeys-row">
                    <kbd className="dl-keycap">Super</kbd>
                    <span className="dl-key-plus">+</span>
                    <kbd className="dl-keycap">Shift</kbd>
                    <span className="dl-key-plus">+</span>
                    <kbd className="dl-keycap accent">C</kbd>
                  </div>
                  <div className="dl-hotkey-info">
                    <span className="dl-hotkey-title">Region Snip</span>
                    <span className="dl-hotkey-desc">Drag a box to copy text to clipboard</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="dl-cta-row">
                <a href="#install" className="dl-btn-primary">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 17, height: 17 }}>
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Download .deb (v1.0.1)
                </a>
                <a href="#simulator" className="dl-btn-ghost">
                  Try Interactive Demo ↘
                </a>
              </div>

              {/* Real-time Hardware Metrics */}
              <div className="dl-metrics-row">
                <div className="dl-metric-item">
                  <span className="dl-metric-val">100% Local</span>
                  <span className="dl-metric-lbl">Private & Offline</span>
                </div>
                <div className="dl-metric-sep" />
                <div className="dl-metric-item">
                  <span className="dl-metric-val">Wayland + X11</span>
                  <span className="dl-metric-lbl">Native System Portals</span>
                </div>
                <div className="dl-metric-sep" />
                <div className="dl-metric-item">
                  <span className="dl-metric-val">100+ Langs</span>
                  <span className="dl-metric-lbl">Offline Language Packs</span>
                </div>
              </div>
            </div>

            {/* Neural Simulator Card */}
            <div id="simulator" className="dl-hero-visual">
              <div className="dl-simulator-card">
                <div className="dl-sim-topbar">
                  <div className="dl-sim-dots">
                    <span className="dl-dot r" />
                    <span className="dl-dot y" />
                    <span className="dl-dot g" />
                  </div>
                  <span className="dl-sim-title">Live Text OCR Demo</span>
                  <span className="dl-sim-badge">{currentPreset.badge}</span>
                </div>

                <div className="dl-sim-tabs">
                  {DEMO_PRESETS.map((p, idx) => (
                    <button
                      key={p.id}
                      className={`dl-sim-tab-btn ${activeTab === idx ? 'active' : ''}`}
                      onClick={() => setActiveTab(idx)}
                    >
                      {p.tabName}
                    </button>
                  ))}
                </div>

                <div className="dl-sim-canvas">
                  {laserActive && <div className="dl-sim-laser" />}

                  {currentPreset.lines.map((line, lIdx) => (
                    <div key={lIdx} className={`dl-sim-line ${line.isComment ? 'comment' : ''}`}>
                      {line.text.split(' ').map((word, wIdx) => {
                        const id = `${activeTab}-${lIdx}-${wIdx}`
                        const isSel = selectedIds.has(id)
                        return (
                          <span
                            key={id}
                            className={`dl-sim-word ${isSel ? 'selected' : ''}`}
                            onMouseDown={(e) => handleWordDown(id, e)}
                            onMouseEnter={() => handleWordEnter(id)}
                          >
                            {word}
                          </span>
                        )
                      })}
                    </div>
                  ))}

                  {selectedIds.size > 0 && (
                    <div className="dl-hud-float">
                      <span className="dl-hud-label">{selectedIds.size} words selected</span>
                      <button className="dl-hud-btn" onClick={handleCopySelection}>
                        Copy to Clipboard
                      </button>
                      <button className="dl-hud-btn sec" onClick={() => setSelectedIds(new Set())}>
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                <div className="dl-sim-footer">
                  <span>Hover or drag to select text</span>
                  <span className="dl-sim-footer-tag">libtesseract5 OCR</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Surfaces Ribbon */}
        <div className="dl-ticker-strip">
          <div className="container dl-ticker-inner">
            <span className="dl-ticker-title">WORKS EVERYWHERE</span>
            <div className="dl-ticker-track-wrap">
              <div className="dl-ticker-roller">
                {[...TICKER_DATA, ...TICKER_DATA].map((item, i) => (
                  <span key={i} className="dl-ticker-item">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="dl-section">
          <div className="container">
            <div className="dl-section-masthead">
              <span className="dl-section-tag">CORE CAPABILITIES</span>
              <h2 className="dl-section-h2">Fast, Private & System Integrated.</h2>
              <p className="dl-section-lead">
                Built specifically for Ubuntu Linux with native screen freeze portals, local OCR execution, and zero bloat.
              </p>
            </div>

            <div className="dl-zigzag-grid">
              {ZIGZAG_FEATURES.map((feat, fIdx) => (
                <div key={feat.idx} className={`dl-zigzag-card ${fIdx % 2 !== 0 ? 'reversed' : ''}`}>
                  <div className="dl-zigzag-content">
                    <span className="dl-zigzag-num">[{feat.idx}]</span>
                    <h3 className="dl-zigzag-h3">{feat.title}</h3>
                    <p className="dl-zigzag-p">{feat.desc}</p>
                    <ul className="dl-zigzag-bullets">
                      {feat.bullets.map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="dl-zigzag-visual">
                    {feat.id === 'qr' && <RealQRCodeVisual onScan={(url) => showToast('Decoded QR URL & copied to clipboard!')} />}
                    {feat.id === 'freeze' && <ScreenFreezeExpVisual />}
                    {feat.id === 'snip' && <RegionSnipExpVisual onCopy={(txt) => showToast('Copied snip to clipboard!')} />}
                    {feat.id === 'privacy' && <LocalPrivacyExpVisual />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benchmarking Matrix */}
        <section id="matrix" className="dl-section alt">
          <div className="container">
            <div className="dl-section-masthead">
              <span className="dl-section-tag">COMPARISON</span>
              <h2 className="dl-section-h2">How Live Text Compares on Ubuntu.</h2>
              <p className="dl-section-lead">
                Comparing Live Text OCR against standard screenshot utilities and command-line tools.
              </p>
            </div>

            <div className="dl-matrix-table-wrap">
              <table className="dl-matrix-table">
                <thead>
                  <tr>
                    <th>Capability</th>
                    <th className="primary-col">
                      <div className="dl-matrix-brand">
                        <span>Live Text OCR</span>
                      </div>
                    </th>
                    <th>GNOME Screenshot</th>
                    <th>Tesseract CLI Scripts</th>
                    <th>NormCap</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td>{row.feature}</td>
                      <td className="primary-col">
                        <span className="dl-tag-active">{row.liveText}</span>
                      </td>
                      <td>
                        <span className="dl-tag-inactive">{row.gnome}</span>
                      </td>
                      <td>
                        <span className="dl-tag-inactive">{row.tesseract}</span>
                      </td>
                      <td>
                        <span className="dl-tag-inactive">{row.normcap}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* CLI Command Suite */}
        <section id="cli" className="dl-section">
          <div className="container">
            <div className="dl-section-masthead">
              <span className="dl-section-tag">COMMANDS</span>
              <h2 className="dl-section-h2">CLI Commands & Shortcuts.</h2>
              <p className="dl-section-lead">
                Trigger workouts directly through keyboard shortcuts or script via terminal.
              </p>
            </div>

            <div className="dl-cli-grid">
              {CLI_LIST.map((c, i) => (
                <div key={i} className="dl-cli-card">
                  <div className="dl-cli-top">
                    <span className="dl-cli-hotkey">{c.hotkey}</span>
                    <button
                      className="dl-cli-copy-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(c.cmd)
                        showToast(`COPIED: ${c.cmd}`)
                      }}
                    >
                      Copy Command
                    </button>
                  </div>
                  <code className="dl-cli-code">$ {c.cmd}</code>
                  <p className="dl-cli-desc">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Installation Zone */}
        <section id="install" className="dl-section alt">
          <div className="container narrow">
            <div className="dl-section-masthead">
              <span className="dl-section-tag">INSTALLATION</span>
              <h2 className="dl-section-h2">Ready to Install on Ubuntu in 30 Seconds.</h2>
              <p className="dl-section-lead">
                Download the compiled .deb package or paste the terminal command below. Apt resolves all dependencies automatically.
              </p>
            </div>

            <div className="dl-install-card">
              <div className="dl-arch-switch">
                <button
                  className={`dl-arch-btn ${arch === 'amd64' ? 'active' : ''}`}
                  onClick={() => setArch('amd64')}
                >
                  x86_64 / amd64 (Intel & AMD)
                </button>
                <button
                  className={`dl-arch-btn ${arch === 'arm64' ? 'active' : ''}`}
                  onClick={() => setArch('arm64')}
                >
                  arm64 (Raspberry Pi 5 / Ampere)
                </button>
              </div>

              <div className="dl-install-layout">
                <div className="dl-deb-box">
                  <div className="dl-deb-title">Native Debian Package</div>
                  <div className="dl-deb-name">{debFilename}</div>
                  <a href={debUrl} download className="dl-btn-primary">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16 }}>
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                    </svg>
                    Download .deb
                  </a>
                </div>

                <div className="dl-term-box">
                  <div className="dl-term-header">
                    <span className="dl-term-title">TERMINAL SCRIPT:</span>
                    <button className="dl-term-copy" onClick={handleCopyCmd}>
                      {copiedCmd ? 'COPIED' : 'COPY'}
                    </button>
                  </div>
                  <pre className="dl-term-code">
                    <code>{terminalCmd}</code>
                  </pre>
                </div>
              </div>
            </div>

            <div className="dl-badges-deck">
              <span className="dl-badge-pill">Ubuntu 22.04 LTS</span>
              <span className="dl-badge-pill">Ubuntu 24.04 LTS</span>
              <span className="dl-badge-pill">GNOME Wayland</span>
              <span className="dl-badge-pill">Xorg / X11</span>
              <span className="dl-badge-pill">MIT Open Source</span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="dl-footer">
        <div className="container dl-footer-grid">
          <div className="dl-footer-brand">
            <span className="dl-footer-title">Live Text OCR for Ubuntu</span>
            <p className="dl-footer-desc">
              Fast, private desktop OCR utility bringing Apple's fluid macOS Live Text screen-freeze
              and word selection experience to modern Ubuntu Linux.
            </p>
          </div>

          <div className="dl-footer-links-col">
            <div className="dl-footer-col">
              <span className="dl-footer-col-h">Navigation</span>
              <a href="#simulator">Demo</a>
              <a href="#features">Features</a>
              <a href="#matrix">Comparison</a>
              <a href="#install">Install Guide</a>
            </div>

            <div className="dl-footer-col">
              <span className="dl-footer-col-h">Links</span>
              <a href="https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu" target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
              <a href="https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu/releases" target="_blank" rel="noreferrer">
                Releases ↗
              </a>
              <a href="https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu/issues" target="_blank" rel="noreferrer">
                Issues ↗
              </a>
            </div>
          </div>
        </div>

        <div className="container dl-footer-sub">
          <span>Released under the MIT License · Built by Aditya Maurya</span>
          <span>Engineered with libtesseract5 neural inferencing</span>
        </div>
      </footer>

      {/* Floating Toast Notification */}
      <div className={`dl-toast ${toastActive ? 'active' : ''}`}>
        <span className="dl-toast-dot" />
        <span>{toastMsg}</span>
      </div>
    </div>
  )
}

export default App
