import { useEffect, useMemo, useState } from 'react'
import './App.css'

const DEMO_PRESETS = [
  {
    id: 'video',
    tabName: '[01] VIDEO PAUSE',
    badge: 'MEDIA STREAM',
    title: 'Extract from YouTube / MPV / VLC buffer',
    lines: [
      { text: '// Realtime Robot Localization ROS2', isComment: true },
      { text: 'import rclpy', isCode: true },
      { text: 'from nav2_simple_commander.robot_navigator import BasicNavigator', isCode: true },
      { text: 'navigator = BasicNavigator()', isCode: true },
      { text: 'navigator.waitUntilNav2Active(localizer="amcl")', isCode: true },
      { text: 'navigator.goToPose(goal_pose)', isCode: true },
    ],
  },
  {
    id: 'pdf',
    tabName: '[02] LOCKED PDF',
    badge: 'DRM ENCRYPTED',
    title: 'Bypass disabled text-selection in research papers',
    lines: [
      { text: '// DeepSeek-V3 Technical Report · Section 4.2', isComment: true },
      { text: 'Loss(θ) = E_{(x,y)} [ -log P_θ(y | x) + λ D_{KL}(P_θ || P_{ref}) ]', isCode: true },
      { text: 'Throughput: 148 tokens/sec on 8x H800 PCIe clusters', isCode: true },
      { text: 'Multi-head Latent Attention (MLA) compression ratio: 93.3%', isCode: true },
      { text: 'Benchmark accuracy: 91.8% on GSM8K reasoning suite', isCode: true },
    ],
  },
  {
    id: 'qr',
    tabName: '[03] QR MATRIX',
    badge: '2FA TOKEN',
    title: 'One-click decode onscreen bar-matrix payloads',
    lines: [
      { text: '# Optical Matrix Parser & Barcode Decoder', isComment: true },
      { text: 'FORMAT: QR_CODE (Version 4, 33x33)', isCode: true },
      { text: 'PAYLOAD: https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu', isCode: true },
      { text: 'CHECKSUM: VALID (ECC Level H, 30% restoration)', isCode: true },
      { text: 'ACTION: Auto-copied URL to history buffer', isCode: true },
    ],
  },
]

const ZIGZAG_FEATURES = [
  {
    idx: '01',
    title: 'Desktop Freeze & Spatial Bounding',
    desc: 'Hit the global keybind. The Wayland screencast portal snapshots the framebuffer in under 42ms. Bounding boxes are computed offline via libtesseract5 neural tessdata.',
    items: [
      'Zero display lag — screen freezes cleanly on multi-head displays',
      'Word-level proximity hover states with sharp selection highlights',
      'Drag lasso or Shift+Click across multiple paragraphs simultaneously',
    ],
    codeSpec: `// Wayland portal capture hook\nconst frame = await compositor.freezeScreen({\n  portal: "org.freedesktop.portal.ScreenCast",\n  captureCursor: false,\n  scaleFactor: window.devicePixelRatio\n});\nconst words = await tesseract.detectWordBoxes(frame);`,
  },
  {
    idx: '02',
    title: '100% Local Neural OCR (Zero Cloud)',
    desc: 'Uncompromising privacy. Not a single pixel, byte, or token ever leaves your computer RAM. Everything executes natively in CPU SIMD or GPU offline.',
    items: [
      'Native C++ libtesseract5 bindings without python overhead',
      'Air-gapped security compliance for banking and defense terminals',
      'Full offline support for 100+ language tessdata packages',
    ],
    codeSpec: `// Offline security guarantee\nassert.strictEqual(process.env.NET_ACCESS, undefined);\nconst ocrResult = tesseract.recognizeSync(roiBuffer, {\n  tessedit_char_whitelist: "UTF-8",\n  oem: OEM.LSTM_ONLY\n});`,
  },
  {
    idx: '03',
    title: 'Rectangular Snip straight to Clipboard',
    desc: 'Press Super+Shift+C. Draw an immediate box over any image, terminal panic, or diagram. Clean monospace text is automatically pushed to the OS clipboard.',
    items: [
      'Intelligent whitespace and newline reconstruction',
      'Decodes high-density tables and indentations without garbled characters',
      'Instant audio/haptic click confirmation upon clipboard write',
    ],
    codeSpec: `// Immediate Region Snip\nbash$ live-text-ocr capture --box=240,120,800,600\n[STATUS] Parsed 48 words in 34ms.\n[CLIPBOARD] Wrote 312 bytes to UTF8_STRING target.`,
  },
  {
    idx: '04',
    title: 'QR Code & Optical Barcode Engine',
    desc: 'Never reach for your smartphone to scan an onscreen QR code again. One shortcut decodes authentication keys, Wi-Fi credentials, or payment links.',
    items: [
      'Decodes QR Code, Data Matrix, Aztec, PDF417, and Code 128',
      'Automatic URL detection with 1-click terminal or browser launch',
      'High tolerance for video glare and low-contrast dark mode screens',
    ],
    codeSpec: `// Barcode & QR Detection\nbash$ live-text-ocr qr --auto-copy\n[DECODED] type: QR_CODE\n[DATA] https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu`,
  },
]

const COMPARISON_DATA = [
  {
    feature: 'Screen freeze & word-level hover selection',
    liveText: 'YES (macOS Parity)',
    gnome: 'NO (Pixel crop only)',
    tesseract: 'NO (Raw CLI only)',
    normcap: 'NO (Box only)',
  },
  {
    feature: '100% Offline execution & Zero Network calls',
    liveText: 'YES (Air-gapped)',
    gnome: 'YES',
    tesseract: 'YES',
    normcap: 'YES',
  },
  {
    feature: 'Interactive drag across multiple paragraphs',
    liveText: 'YES',
    gnome: 'NO',
    tesseract: 'NO',
    normcap: 'NO',
  },
  {
    feature: 'Onscreen QR & Barcode matrix decoder',
    liveText: 'YES (Integrated)',
    gnome: 'NO',
    tesseract: 'NO (Needs zbar)',
    normcap: 'NO',
  },
  {
    feature: 'Tray clip history with pinned items',
    liveText: 'YES (GNOME Applet)',
    gnome: 'NO',
    tesseract: 'NO',
    normcap: 'NO',
  },
  {
    feature: 'Native Debian package (.deb) installer',
    liveText: 'YES (.deb)',
    gnome: 'Built-in (No OCR)',
    tesseract: 'Manual script',
    normcap: 'Flatpak/AppImage',
  },
]

const CLI_COMMANDS = [
  { cmd: 'live-text-ocr live', desc: 'Launch full desktop interactive overlay', hotkey: 'Super+Shift+O' },
  { cmd: 'live-text-ocr capture', desc: 'Snip rectangular area to clipboard', hotkey: 'Super+Shift+C' },
  { cmd: 'live-text-ocr qr', desc: 'Scan onscreen QR code or barcode', hotkey: 'Super+Shift+Q' },
  { cmd: 'live-text-ocr history', desc: 'Open searchable clipboard clip history', hotkey: 'Super+Shift+H' },
  { cmd: 'live-text-ocr download-lang deu jpn', desc: 'Download offline tesseract language packs', hotkey: 'CLI' },
]

const TICKER_ITEMS = [
  'PAUSED YOUTUBE & VLC VIDEOS',
  'UNCOPYABLE DRM RESEARCH PAPERS',
  'REMOTE DESKTOPS (ANYDESK / VNC)',
  'VS CODE & TERMINAL PANICS',
  'FIGMA & CANVAS UI PROTOTYPES',
  'DISCORD & SLACK SCREENSHOTS',
  'ZOOM & MEET SLIDES',
  'TIFF ARCHIVES & INVOICE SCANS',
]

function App() {
  const [activePreset, setActivePreset] = useState(0)
  const currentDemo = DEMO_PRESETS[activePreset]

  const [selectedIds, setSelectedIds] = useState(new Set())
  const [isMouseDown, setIsMouseDown] = useState(false)
  const [scanPulse, setScanPulse] = useState(true)
  const [toastMsg, setToastMsg] = useState(null)
  const [toastActive, setToastActive] = useState(false)

  const [installArch, setInstallArch] = useState('amd64')
  const [cmdCopied, setCmdCopied] = useState(false)

  const debFilename = `live-text-ocr_1.0.1-1_${installArch}.deb`
  const debUrl = `https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu/releases/download/v1.0.1/${debFilename}`
  const terminalCmd = `wget ${debUrl}\nsudo apt install ./${debFilename}`

  const showToast = (msg) => {
    setToastMsg(msg)
    setToastActive(true)
    setTimeout(() => setToastActive(false), 2200)
  }

  // Deconstruct words for interactive selection
  const words = useMemo(() => {
    const list = []
    currentDemo.lines.forEach((line, lineIdx) => {
      line.text.split(' ').forEach((w, wordIdx) => {
        list.push({
          id: `${activePreset}-${lineIdx}-${wordIdx}`,
          text: w,
          lineIdx,
          isComment: line.isComment,
        })
      })
    })
    return list
  }, [activePreset, currentDemo])

  useEffect(() => {
    setSelectedIds(new Set())
    setScanPulse(true)
    const t = setTimeout(() => setScanPulse(false), 1200)
    return () => clearTimeout(t)
  }, [activePreset])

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

  const copySelection = () => {
    if (selectedText) {
      navigator.clipboard.writeText(selectedText)
      showToast(`COPIED [${selectedIds.size} WORDS] TO CLIPBOARD`)
    }
  }

  const copyInstallTerminal = () => {
    navigator.clipboard.writeText(terminalCmd)
    setCmdCopied(true)
    showToast('APT COMMAND COPIED TO CLIPBOARD')
    setTimeout(() => setCmdCopied(false), 2000)
  }

  return (
    <div className="brutalist-shell">
      {/* Brutalist System Notice Bar */}
      <div className="sys-banner">
        <div className="banner-left">
          <span className="blink-dot" />
          <span>SYS_STATUS: OPERATIONAL (OFFLINE ENGINE)</span>
        </div>
        <div className="banner-right">
          <span>PLATFORM: UBUNTU 22.04 / 24.04 (WAYLAND + X11)</span>
          <span>TAG: v1.0.1</span>
        </div>
      </div>

      {/* Main Brutalist Header */}
      <header className="brutalist-nav">
        <div className="nav-grid">
          <a href="#" className="brand-box">
            <div className="brand-icon-box">T</div>
            <div className="brand-text-block">
              <span className="brand-main">LIVE-TEXT-OCR</span>
              <span className="brand-sub">FOR UBUNTU LINUX</span>
            </div>
          </a>

          <nav className="nav-links-deck">
            <a href="#demo" className="nav-link-cell">DEMO</a>
            <a href="#features" className="nav-link-cell">FEATURES</a>
            <a href="#comparison" className="nav-link-cell">BENCHMARKS</a>
            <a href="#cli" className="nav-link-cell">CLI_SUITE</a>
            <a href="#install" className="nav-link-cell cta">INSTALL .DEB</a>
            <a
              href="https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu"
              target="_blank"
              rel="noreferrer"
              className="nav-link-cell"
            >
              GITHUB ↗
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* Split Screen Hero per DESIGN.md */}
        <section className="hero-brutalist">
          <div className="hero-split-grid">
            <div className="hero-editorial-col">
              <span className="hero-pre-tag">DOCUMENTATION SPEC // VER 1.0.1</span>
              <h1 className="hero-mega-title">
                COPY ANY TEXT <br />
                <span className="highlight-strike">ON YOUR SCREEN.</span>
              </h1>

              <p className="hero-manifesto">
                A raw, unapologetic, native OCR utility for Ubuntu. Freeze any paused video, unselectable PDF,
                terminal panic, or remote session. Hover words, drag-select lines, and copy immediately to clipboard.
                Powered 100% locally by libtesseract5 neural models. Zero network calls.
              </p>

              {/* Tactile Brutalist Key Modules */}
              <div className="brutalist-keys-zone">
                <div className="key-strip-card">
                  <div className="keys-cluster">
                    <kbd className="brutalist-kbd">SUPER</kbd>
                    <span className="key-plus">+</span>
                    <kbd className="brutalist-kbd">SHIFT</kbd>
                    <span className="key-plus">+</span>
                    <kbd className="brutalist-kbd invert">O</kbd>
                  </div>
                  <div className="key-label-desc">
                    INTERACTIVE OVERLAY
                    <span>Freeze desktop & hover words</span>
                  </div>
                </div>

                <div className="key-strip-card">
                  <div className="keys-cluster">
                    <kbd className="brutalist-kbd">SUPER</kbd>
                    <span className="key-plus">+</span>
                    <kbd className="brutalist-kbd">SHIFT</kbd>
                    <span className="key-plus">+</span>
                    <kbd className="brutalist-kbd invert">C</kbd>
                  </div>
                  <div className="key-label-desc">
                    REGION SNIP
                    <span>Draw box straight to clipboard</span>
                  </div>
                </div>
              </div>

              {/* Harsh Action Buttons */}
              <div className="hero-cta-deck">
                <a href="#install" className="btn-brutalist-primary">
                  DOWNLOAD .DEB PACKAGE
                </a>
                <a href="#demo" className="btn-brutalist-outline">
                  TRY INTERACTIVE DEMO ↘
                </a>
              </div>

              {/* Raw Specs Matrix */}
              <div className="hero-stats-row">
                <div className="stat-cell">
                  <span className="stat-val">0ms</span>
                  <span className="stat-lbl">NETWORK TELEMETRY</span>
                </div>
                <div className="stat-cell">
                  <span className="stat-val">WAYLAND</span>
                  <span className="stat-lbl">& X11 NATIVE</span>
                </div>
                <div className="stat-cell">
                  <span className="stat-val">100+ LANGS</span>
                  <span className="stat-lbl">OFFLINE NEURAL</span>
                </div>
              </div>
            </div>

            {/* Right Column: Brutalist Visual Terminal */}
            <div id="demo" className="hero-visual-col">
              <div className="brutalist-terminal">
                <div className="terminal-top-strip">
                  <div className="window-controls-square">
                    <span className="win-box close" />
                    <span className="win-box min" />
                    <span className="win-box max" />
                  </div>
                  <span>LIVE-TEXT-OCR // SIMULATOR</span>
                  <span className="terminal-status-tag">{currentDemo.badge}</span>
                </div>

                <div className="terminal-mode-selector">
                  {DEMO_PRESETS.map((p, idx) => (
                    <button
                      key={p.id}
                      className={`mode-tab-btn ${activePreset === idx ? 'active' : ''}`}
                      onClick={() => setActivePreset(idx)}
                    >
                      {p.tabName}
                    </button>
                  ))}
                </div>

                <div className="terminal-canvas-view">
                  {scanPulse && <div className="brutalist-laser-sweep" />}

                  {currentDemo.lines.map((line, lIdx) => (
                    <div key={lIdx} className={`terminal-line-row ${line.isComment ? 'comment' : ''}`}>
                      {line.text.split(' ').map((word, wIdx) => {
                        const id = `${activePreset}-${lIdx}-${wIdx}`
                        const isSel = selectedIds.has(id)
                        return (
                          <span
                            key={id}
                            className={`raw-word-box ${isSel ? 'selected' : ''}`}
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
                    <div className="terminal-hud-floating">
                      <span>[{selectedIds.size} WORDS SELECTED]</span>
                      <button className="hud-btn-raw" onClick={copySelection}>
                        COPY
                      </button>
                      <button className="hud-btn-raw secondary" onClick={() => setSelectedIds(new Set())}>
                        CLEAR
                      </button>
                    </div>
                  )}
                </div>

                <div className="terminal-bar-footer">
                  <span>CLICK & DRAG TO SELECT WORDS</span>
                  <span>ENGINE: LIBTESSERACT5.3</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Marquee Strip */}
        <div className="brutalist-ticker">
          <div className="ticker-track-raw" aria-hidden="true">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
              <span key={i} className="ticker-entry">
                ✦ {item}
              </span>
            ))}
          </div>
        </div>

        {/* Zig-Zag Feature Section per DESIGN.md */}
        <section id="features" className="brutalist-section">
          <div className="container">
            <div className="section-masthead">
              <span className="section-code-pill">// 01_ARCHITECTURE</span>
              <h2 className="section-big-title">RAW CAPABILITIES. NO FLUFF.</h2>
              <p className="section-subtext">
                Designed to behave like a core OS primitive. No Electron bloat, no subscription gates, no cloud APIs.
              </p>
            </div>

            <div className="zigzag-feature-grid">
              {ZIGZAG_FEATURES.map((feat, fIdx) => (
                <div key={feat.idx} className={`zigzag-row ${fIdx % 2 !== 0 ? 'reverse' : ''}`}>
                  <div className="zigzag-info-panel">
                    <span className="zigzag-index-num">[{feat.idx}]</span>
                    <h3 className="zigzag-title">{feat.title}</h3>
                    <p className="zigzag-desc">{feat.desc}</p>
                    <ul className="zigzag-list">
                      {feat.items.map((it, itIdx) => (
                        <li key={itIdx}>{it}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="zigzag-visual-panel">
                    <pre className="code-spec-box">
                      <code>{feat.codeSpec}</code>
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison Matrix Table per DESIGN.md */}
        <section id="comparison" className="brutalist-section">
          <div className="container">
            <div className="section-masthead">
              <span className="section-code-pill">// 02_BENCHMARK_MATRIX</span>
              <h2 className="section-big-title">FEATURE AUDIT VS LINUX TOOLS.</h2>
              <p className="section-subtext">
                Strict functional comparison against common terminal workflows and screenshot utilities.
              </p>
            </div>

            <div className="raw-table-wrapper">
              <table className="raw-brutalist-table">
                <thead>
                  <tr>
                    <th>CAPABILITY SPEC</th>
                    <th className="primary-col">LIVE-TEXT-OCR</th>
                    <th>GNOME SCREENSHOT</th>
                    <th>TESSERACT CLI</th>
                    <th>NORMCAP</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_DATA.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td>{row.feature}</td>
                      <td className="primary-col">
                        <span className="tag-included">{row.liveText}</span>
                      </td>
                      <td>
                        <span className={row.gnome.includes('YES') ? 'tag-included' : 'tag-excluded'}>
                          {row.gnome}
                        </span>
                      </td>
                      <td>
                        <span className={row.tesseract.includes('YES') ? 'tag-included' : 'tag-excluded'}>
                          {row.tesseract}
                        </span>
                      </td>
                      <td>
                        <span className={row.normcap.includes('YES') ? 'tag-included' : 'tag-excluded'}>
                          {row.normcap}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* CLI Command Suite */}
        <section id="cli" className="brutalist-section">
          <div className="container">
            <div className="section-masthead">
              <span className="section-code-pill">// 03_CLI_DAEMON</span>
              <h2 className="section-big-title">COMMAND LINE INTERFACE.</h2>
              <p className="section-subtext">
                Integrate directly with i3/sway keybindings, headless cron workers, or pipe stdout to jq.
              </p>
            </div>

            <div className="cli-brutalist-grid">
              {CLI_COMMANDS.map((c, i) => (
                <div key={i} className="cli-module-brutalist">
                  <div className="cli-card-topbar">
                    <span className="cli-tag">{c.hotkey}</span>
                    <button
                      className="cli-copy-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(c.cmd)
                        showToast(`COPIED: ${c.cmd}`)
                      }}
                    >
                      COPY_CMD
                    </button>
                  </div>
                  <div className="cli-code-display">
                    <code>$ {c.cmd}</code>
                  </div>
                  <p className="cli-card-explanation">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Installation Section */}
        <section id="install" className="brutalist-section">
          <div className="container narrow">
            <div className="section-masthead">
              <span className="section-code-pill">// 04_DEPLOYMENT</span>
              <h2 className="section-big-title">INSTALL VIA APT / DEB.</h2>
              <p className="section-subtext">
                Pure native Debian packaging with automated shared library resolution (libtesseract5, liblept5).
              </p>
            </div>

            <div className="brutalist-install-box">
              <div className="arch-toggle-raw">
                <button
                  className={`arch-btn-raw ${installArch === 'amd64' ? 'active' : ''}`}
                  onClick={() => setInstallArch('amd64')}
                >
                  X86_64 / AMD64 (INTEL & AMD)
                </button>
                <button
                  className={`arch-btn-raw ${installArch === 'arm64' ? 'active' : ''}`}
                  onClick={() => setInstallArch('arm64')}
                >
                  ARM64 (RASPBERRY PI 5 / AMPERE)
                </button>
              </div>

              <div className="install-split-layout">
                <div className="deb-card-raw">
                  <span className="deb-heading">COMPILED DEBIAN PACKAGE</span>
                  <div className="deb-name">{debFilename}</div>
                  <a href={debUrl} download className="btn-brutalist-primary">
                    DOWNLOAD .DEB
                  </a>
                </div>

                <div className="terminal-install-box">
                  <div className="terminal-install-header">
                    <span className="terminal-title-text">TERMINAL SCRIPT:</span>
                    <button className="hud-btn-raw" onClick={copyInstallTerminal}>
                      {cmdCopied ? 'COPIED' : 'COPY'}
                    </button>
                  </div>
                  <pre className="terminal-code-raw">
                    <code>{terminalCmd}</code>
                  </pre>
                </div>
              </div>
            </div>

            <div className="badges-brutalist-row">
              <span className="badge-raw-chip">UBUNTU 22.04 LTS</span>
              <span className="badge-raw-chip">UBUNTU 24.04 LTS</span>
              <span className="badge-raw-chip">GNOME WAYLAND</span>
              <span className="badge-raw-chip">XORG / X11</span>
              <span className="badge-raw-chip">MIT LICENSE</span>
            </div>
          </div>
        </section>
      </main>

      {/* Brutalist Footer */}
      <footer className="brutalist-footer">
        <div className="container footer-main-grid">
          <div className="footer-bio-block">
            <span className="footer-brand-title">LIVE-TEXT-OCR // UBUNTU</span>
            <p className="footer-desc">
              Open source project created to bring Apple's macOS Live Text screen-freeze and word-boundary
              interaction to modern Linux desktops without cloud telemetry.
            </p>
          </div>

          <div className="footer-nav-columns">
            <div className="footer-column">
              <span className="footer-column-heading">INDEX</span>
              <a href="#demo">SIMULATOR</a>
              <a href="#features">CAPABILITIES</a>
              <a href="#comparison">MATRIX</a>
              <a href="#install">INSTALL</a>
            </div>

            <div className="footer-column">
              <span className="footer-column-heading">REPOSITORY</span>
              <a href="https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu" target="_blank" rel="noreferrer">
                GITHUB REPO ↗
              </a>
              <a href="https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu/releases" target="_blank" rel="noreferrer">
                RELEASES ↗
              </a>
              <a href="https://github.com/iamadityamaurya/Live-Text-Like-Mac-in-Ubuntu/issues" target="_blank" rel="noreferrer">
                BUG TRACKER ↗
              </a>
            </div>
          </div>
        </div>

        <div className="container footer-sub-bar">
          <span>COPYRIGHT (C) 2026 ADITYA MAURYA · MIT LICENSE</span>
          <span>BUILT WITH LIBTESSERACT5 + WAYLAND PROTOCOLS</span>
        </div>
      </footer>

      {/* Brutalist Tactical Toast */}
      <div className={`brutalist-toast ${toastActive ? 'active' : ''}`}>
        <span>{toastMsg}</span>
      </div>
    </div>
  )
}

export default App
