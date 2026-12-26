import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { useNotion } from '../context/NotionContext.jsx'
import { macondoQuotes } from '../data/quotes.js'
import { threeBodyQuotes } from '../data/threeBodyQuotes.js'

const STORAGE_KEY = 'hakuriver_quote_book'
const VALID_FILTERS = ['all', 'solitude', 'three-body']

const SOLITUDE_POOL = macondoQuotes.map((q) => ({
  ...q,
  book: 'solitude',
}))

const THREE_BODY_POOL = threeBodyQuotes.map((q) => ({
  ...q,
  book: 'three-body',
}))

const ALL_QUOTES = [...SOLITUDE_POOL, ...THREE_BODY_POOL]

function getPoolByFilter(filter) {
  if (filter === 'solitude') return SOLITUDE_POOL
  if (filter === 'three-body') return THREE_BODY_POOL
  return ALL_QUOTES
}

function readSavedFilter() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved && VALID_FILTERS.includes(saved)) return saved
  } catch {
    // ignore storage access issues
  }
  return 'all'
}

function pickRandomQuote(pool, excludeId = null) {
  if (!pool.length) return ALL_QUOTES[0]
  if (pool.length === 1) return pool[0]
  let candidate
  do {
    candidate = pool[Math.floor(Math.random() * pool.length)]
  } while (excludeId && candidate.id === excludeId)
  return candidate
}

// 极简纤细线框矢量图标（无任何 emoji 骰子，纯粹 Notion 质感）
function RefreshIcon({ className = '' }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M21.5 2v6h-6" />
      <path d="M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
    </svg>
  )
}

function CopyIcon({ className = '' }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CheckIcon({ className = '' }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function ChevronIcon({ open = false }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
        transition: 'transform 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function QuillIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19l7-7 3 3-7 7-3-3z" />
      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
      <path d="M2 2l7.586 7.586" />
      <circle cx="11" cy="11" r="2" />
    </svg>
  )
}

// 极简线框三体三恒星轨道图标
function ThreeBodyIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="9.5" ry="4.4" transform="rotate(-28 12 12)" />
      <ellipse cx="12" cy="12" rx="9.5" ry="4.4" transform="rotate(32 12 12)" />
      <circle cx="6.2" cy="8.2" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="17.8" cy="9.4" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="16.4" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

export default function SolitudeQuote() {
  const { lang } = useNotion()
  const isZh = lang === 'zh'

  const [bookFilter, setBookFilter] = useState(() => readSavedFilter())
  const [current, setCurrent] = useState(() => pickRandomQuote(getPoolByFilter(readSavedFilter())))
  const [isExpanded, setIsExpanded] = useState(false)
  const [isFading, setIsFading] = useState(false)
  const [isSpinning, setIsSpinning] = useState(false)
  const [copied, setCopied] = useState(false)

  const fadeTimerRef = useRef(null)
  const spinTimerRef = useRef(null)
  const copyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      clearTimeout(fadeTimerRef.current)
      clearTimeout(spinTimerRef.current)
      clearTimeout(copyTimerRef.current)
    }
  }, [])

  const activePool = useMemo(() => getPoolByFilter(bookFilter), [bookFilter])
  const isThreeBody = current.book === 'three-body'

  const transitionToQuote = useCallback((nextQuote, spin = false) => {
    clearTimeout(fadeTimerRef.current)
    setIsFading(true)
    if (spin) {
      clearTimeout(spinTimerRef.current)
      setIsSpinning(true)
    }
    fadeTimerRef.current = setTimeout(() => {
      setCurrent(nextQuote)
      setIsFading(false)
    }, 160)
    if (spin) {
      spinTimerRef.current = setTimeout(() => {
        setIsSpinning(false)
      }, 450)
    }
  }, [])

  const handleSelectBook = useCallback((nextFilter) => {
    if (nextFilter === bookFilter) return
    setBookFilter(nextFilter)
    try {
      window.localStorage.setItem(STORAGE_KEY, nextFilter)
    } catch {
      // ignore storage errors
    }

    if (nextFilter !== 'all' && current.book !== nextFilter) {
      const nextPool = getPoolByFilter(nextFilter)
      transitionToQuote(pickRandomQuote(nextPool), false)
    }
  }, [bookFilter, current.book, transitionToQuote])

  const handleNextQuote = useCallback(() => {
    if (activePool.length <= 1) return
    const nextQuote = pickRandomQuote(activePool, current.id)
    transitionToQuote(nextQuote, true)
  }, [activePool, current.id, transitionToQuote])

  const displayCharacter = isThreeBody && !isZh ? current.characterEn : current.character
  const displayChapter = isThreeBody && !isZh ? current.chapterEn : current.chapter

  const handleCopy = useCallback(async () => {
    const quoteText = isZh ? current.textZh : current.textEn
    let citeText
    if (isThreeBody) {
      citeText = isZh
        ? `${current.character} · 《三体》（${current.chapter}）`
        : `${current.characterEn}, Remembrance of Earth’s Past (${current.chapterEn})`
    } else {
      citeText = isZh
        ? `${current.character} · 《百年孤独》${current.chapter}`
        : `${current.character}, One Hundred Years of Solitude (${current.chapter})`
    }
    const textToCopy = isZh ? `“${quoteText}” —— ${citeText}` : `“${quoteText}” — ${citeText}`

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy)
      } else {
        const ta = document.createElement('textarea')
        ta.value = textToCopy
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied(true)
      clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.warn('Copy failed:', err)
    }
  }, [current, isThreeBody, isZh])

  const filterTabs = [
    { key: 'all', label: isZh ? '全部' : 'All' },
    { key: 'solitude', label: isZh ? '百年孤独' : 'Solitude' },
    { key: 'three-body', label: isZh ? '三体' : 'Three-Body' },
  ]

  const toggleLabel = isThreeBody
    ? (isExpanded
        ? (isZh ? '收起原著考据与英文译文' : 'Hide Context & Chinese Original')
        : (isZh ? '查看原著考据与英文译文' : 'View Context & Chinese Original'))
    : (isExpanded
        ? (isZh ? '收起文学考据与西语原文' : 'Hide Context & Spanish')
        : (isZh ? '查看原著考据与西语原文' : 'View Context & Spanish'))

  const attributionText = isThreeBody
    ? (isZh ? `${current.character} · 《三体》` : `${current.characterEn}, Remembrance of Earth’s Past`)
    : (isZh ? `${current.character} · 《百年孤独》` : `${current.character}, One Hundred Years of Solitude`)

  const drawerSecondaryPill = isThreeBody
    ? (isZh ? 'ENGLISH 译文' : '中文原著 · ORIGINAL')
    : 'ESPAÑOL 原文'

  const drawerSecondaryText = isThreeBody
    ? (isZh ? `“${current.textEn}”` : `「${current.textZh}」`)
    : `“${current.textEs}”`

  const drawerContextNote = isThreeBody
    ? (isZh ? current.contextNote : current.contextNoteEn)
    : current.contextNote

  return (
    <div
      className="notion-solitude-quote"
      data-book={current.book}
      role="region"
      aria-label={isZh ? '典藏文学名言卡片' : 'Curated Literary Quotes'}
    >
      {/* 极淡优雅的水印双引号 */}
      <div className="notion-quote-watermark" aria-hidden="true">“</div>

      {/* 顶部控制行：书目切换分段器 + 换一句 / 复制工具栏 */}
      <div className="notion-quote-controls">
        <div
          className="notion-book-switcher"
          role="tablist"
          aria-label={isZh ? '名言书目筛选' : 'Filter quotes by book'}
        >
          {filterTabs.map((tab) => {
            const active = bookFilter === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={`notion-book-tab ${active ? 'active' : ''}`}
                data-tab={tab.key}
                onClick={() => handleSelectBook(tab.key)}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="notion-quote-toolbar">
          <button
            type="button"
            className="notion-quote-btn"
            onClick={handleNextQuote}
            title={isZh ? '随机换一句' : 'Shuffle quote'}
            aria-label={isZh ? '随机换一句' : 'Shuffle quote'}
          >
            <RefreshIcon className={isSpinning ? 'icon-spin' : ''} />
            <span>{isZh ? '换一句' : 'Shuffle'}</span>
          </button>

          <button
            type="button"
            className={`notion-quote-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopy}
            title={copied ? (isZh ? '已复制名言' : 'Copied') : (isZh ? '复制名言' : 'Copy')}
            aria-label={copied ? (isZh ? '已复制名言' : 'Copied') : (isZh ? '复制名言' : 'Copy')}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span>{copied ? (isZh ? '已复制' : 'Copied') : (isZh ? '复制' : 'Copy')}</span>
          </button>
        </div>
      </div>

      {/* 书目与出处元信息标签行 */}
      <div className={`notion-quote-meta-badges ${isFading ? 'fading' : ''}`}>
        <span className="notion-badge-kicker">
          {isThreeBody ? <ThreeBodyIcon /> : <QuillIcon />}
          <span>
            {isThreeBody
              ? (isZh ? '三体' : 'Three-Body')
              : (isZh ? '百年孤独' : 'Cien Años')}
          </span>
        </span>
        <span className="notion-badge-character">{displayCharacter}</span>
        <span className="notion-badge-chapter">{displayChapter}</span>
      </div>

      {/* 核心引言排版（沉浸式长篇衬线文学排版） */}
      <div className={`notion-quote-content ${isFading ? 'fading' : ''}`}>
        <p className="notion-quote-text">
          {isZh ? current.textZh : current.textEn}
        </p>
      </div>

      {/* 底部功能栏：考据折叠触发器 + 署名细线 */}
      <div className="notion-quote-bottom-bar">
        <button
          type="button"
          className="notion-context-toggle-btn"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
        >
          <span className="toggle-label">{toggleLabel}</span>
          <ChevronIcon open={isExpanded} />
        </button>

        <div className="notion-quote-attribution">
          <span className="attr-dash" />
          <span className="attr-author">{attributionText}</span>
        </div>
      </div>

      {/* 文学手稿式考据抽屉 */}
      <div className={`notion-context-drawer ${isExpanded ? 'open' : ''}`}>
        <div className="notion-context-drawer-body">
          {/* 双语对照手稿（百年孤独显示西语原文；三体在中文模式显示英译，英文模式显示中文原著） */}
          <div className="notion-context-item">
            <div className="context-item-header">
              <span className="context-item-pill">{drawerSecondaryPill}</span>
            </div>
            <p className={`notion-context-es ${isThreeBody && !isZh ? 'is-zh-original' : ''}`}>
              {drawerSecondaryText}
            </p>
          </div>

          {/* 原著深度情境解构 */}
          <div className="notion-context-item">
            <div className="context-item-header">
              <span className="context-item-pill">{isZh ? '原著情境考据' : 'LITERARY CONTEXT'}</span>
            </div>
            <p className="notion-context-note">
              {drawerContextNote}
            </p>
          </div>

          {/* 仅《百年孤独》显示直达马孔多原著资料库外链 */}
          {!isThreeBody && (
            <div className="notion-context-footer">
              <a
                href="https://macondo-guide.pages.dev/lexicon"
                target="_blank"
                rel="noopener noreferrer"
                className="notion-lexicon-link"
                title="进入《百年孤独》马孔多原著全景百科与意象辞书"
              >
                <QuillIcon />
                <span>{isZh ? '探索《百年孤独》全景资料库与魔幻意象辞书 →' : 'Explore Macondo Lexicon & Motifs →'}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
