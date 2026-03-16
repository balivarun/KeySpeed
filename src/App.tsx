import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

const COMMON_WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it',
  'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this',
  'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or',
  'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
  'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
  'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know',
  'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could',
  'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come',
  'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how',
  'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because',
  'any', 'these', 'give', 'day', 'most', 'us', 'great', 'between', 'need',
  'large', 'often', 'hand', 'high', 'place', 'hold', 'turn', 'where',
  'much', 'before', 'move', 'right', 'old', 'too', 'same', 'tell',
  'does', 'set', 'three', 'air', 'play', 'small', 'number', 'off',
  'always', 'next', 'show', 'every', 'near', 'add', 'food', 'own',
  'below', 'country', 'plant', 'last', 'school', 'keep', 'tree', 'never',
  'start', 'city', 'earth', 'eyes', 'light', 'thought', 'head', 'under',
  'story', 'left', 'few', 'while', 'along', 'might', 'close', 'something',
  'seem', 'hard', 'open', 'begin', 'life', 'those', 'both', 'paper',
  'together', 'got', 'group', 'run', 'important', 'until', 'children',
  'side', 'feet', 'car', 'mile', 'night', 'walk', 'white', 'sea', 'began',
  'grow', 'took', 'river', 'four', 'carry', 'state', 'once', 'book',
  'hear', 'stop', 'without', 'second', 'later', 'idea', 'enough', 'eat',
  'face', 'watch', 'far', 'real', 'almost', 'let', 'above', 'girl',
  'sometimes', 'cut', 'young', 'talk', 'soon', 'list', 'song',
  'leave', 'family', 'body', 'music', 'color', 'stand', 'sun',
  'fish', 'area', 'mark', 'horse', 'problem', 'complete', 'room', 'knew',
  'since', 'ever', 'piece', 'told', 'usually', 'didn', 'friends', 'easy',
  'heard', 'order', 'red', 'door', 'sure', 'become', 'top', 'ship',
  'across', 'today', 'during', 'short', 'better', 'best', 'however',
  'low', 'hours', 'black', 'products', 'happen', 'whole', 'measure',
  'remember', 'early', 'waves', 'reached', 'listen', 'wind', 'rock',
  'space', 'covered', 'fast', 'several', 'hold', 'himself', 'toward',
  'five', 'step', 'morning', 'passed', 'vowel', 'true', 'hundred',
  'against', 'pattern', 'numeral', 'table', 'north', 'slowly', 'money',
  'map', 'farm', 'pulled', 'draw', 'voice', 'power', 'town', 'fine',
  'drive', 'led', 'cry', 'dark', 'machine', 'note', 'waiting', 'plan',
  'figure', 'star', 'box', 'noun', 'field', 'rest', 'able', 'pound',
  'done', 'beauty', 'drive', 'stood', 'contain', 'front', 'teach',
  'final', 'given', 'green', 'oh', 'quick', 'develop', 'ocean', 'warm',
  'free', 'minute', 'strong', 'special', 'behind', 'clear', 'tail',
  'produce', 'fact', 'street', 'inch', 'multiply', 'nothing', 'course',
  'stay', 'wheel', 'full', 'force', 'blue', 'object', 'decide', 'surface',
  'deep', 'moon', 'island', 'foot', 'system', 'busy', 'test', 'record',
  'boat', 'common', 'gold', 'possible', 'plane', 'age', 'dry', 'wonder',
  'laugh', 'thousand', 'ago', 'ran', 'check', 'game', 'shape', 'yes',
  'hot', 'miss', 'brought', 'heat', 'snow', 'tire', 'bring', 'yes',
  'distant', 'fill', 'east', 'paint', 'language', 'among',
]

function generateWords(count = 80): string[] {
  const pool = [...COMMON_WORDS]
  const result: string[] = []
  while (result.length < count) {
    pool.sort(() => Math.random() - 0.5)
    result.push(...pool.slice(0, Math.min(count - result.length, pool.length)))
  }
  return result.slice(0, count)
}

function computeStats(results: string[], words: string[], startTime: number): { wpm: number; accuracy: number } {
  let correct = 0
  let total = 0
  results.forEach((typed, i) => {
    const word = words[i] ?? ''
    for (let j = 0; j < typed.length; j++) {
      total++
      if (j < word.length && typed[j] === word[j]) correct++
    }
    if (i < results.length - 1) { correct++; total++ } // space
  })
  const elapsed = Math.max(0.01, (Date.now() - startTime) / 60000)
  const wpm = Math.max(0, Math.round((correct / 5) / elapsed))
  const accuracy = total > 0 ? Math.min(100, Math.round((correct / total) * 100)) : 100
  return { wpm, accuracy }
}

type GameStatus = 'idle' | 'running' | 'finished'

export default function App() {
  const [words, setWords] = useState<string[]>(() => generateWords())
  const [timeMode, setTimeMode] = useState(30)
  const [timeLeft, setTimeLeft] = useState(30)
  const [status, setStatus] = useState<GameStatus>('idle')
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [currentInput, setCurrentInput] = useState('')
  const [wordResults, setWordResults] = useState<string[]>([])
  const [startTime, setStartTime] = useState<number | null>(null)
  const [finalWpm, setFinalWpm] = useState(0)
  const [finalAccuracy, setFinalAccuracy] = useState(0)
  const [liveWpm, setLiveWpm] = useState(0)
  const [liveAccuracy, setLiveAccuracy] = useState(100)

  const inputRef = useRef<HTMLInputElement>(null)
  const currentWordRef = useRef<HTMLSpanElement>(null)
  const wordsContainerRef = useRef<HTMLDivElement>(null)

  // Refs for use inside timer closure (avoids stale closures)
  const wordResultsRef = useRef<string[]>([])
  const currentInputRef = useRef('')
  const startTimeRef = useRef<number | null>(null)
  const wordsRef = useRef(words)

  useEffect(() => { wordResultsRef.current = wordResults }, [wordResults])
  useEffect(() => { currentInputRef.current = currentInput }, [currentInput])
  useEffect(() => { startTimeRef.current = startTime }, [startTime])
  useEffect(() => { wordsRef.current = words }, [words])

  // Timer
  useEffect(() => {
    if (status !== 'running') return
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval)
          const allResults = [...wordResultsRef.current]
          if (currentInputRef.current.trim()) allResults.push(currentInputRef.current)
          const st = startTimeRef.current ?? Date.now()
          const { wpm, accuracy } = computeStats(allResults, wordsRef.current, st)
          setFinalWpm(wpm)
          setFinalAccuracy(accuracy)
          setStatus('finished')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [status])

  // Live stats update
  useEffect(() => {
    if (status !== 'running' || !startTime) return
    const all = [...wordResults, currentInput].filter(s => s.length > 0)
    if (all.length === 0) return
    const { wpm, accuracy } = computeStats(all, words, startTime)
    setLiveWpm(wpm)
    setLiveAccuracy(accuracy)
  }, [wordResults, currentInput, status, startTime, words])

  // Scroll current word into view
  useEffect(() => {
    const container = wordsContainerRef.current
    const word = currentWordRef.current
    if (!container || !word) return
    const wordBottom = word.offsetTop + word.offsetHeight
    const containerBottom = container.scrollTop + container.clientHeight
    if (wordBottom > containerBottom - 10 || word.offsetTop < container.scrollTop) {
      container.scrollTo({ top: word.offsetTop - container.clientHeight / 3, behavior: 'smooth' })
    }
  }, [currentWordIndex])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status === 'finished') return
    const val = e.target.value

    if (status === 'idle' && val.length > 0) {
      const now = Date.now()
      setStatus('running')
      setStartTime(now)
      startTimeRef.current = now
    }

    if (val.endsWith(' ')) {
      if (val.trim() === '') return
      const typed = val.trimEnd()
      const next = [...wordResultsRef.current, typed]
      setWordResults(next)
      wordResultsRef.current = next
      setCurrentWordIndex(i => i + 1)
      setCurrentInput('')
      currentInputRef.current = ''
      return
    }

    setCurrentInput(val)
    currentInputRef.current = val
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (status === 'finished') return
    if (e.key === 'Backspace' && currentInput === '' && currentWordIndex > 0) {
      e.preventDefault()
      const prev = wordResultsRef.current[wordResultsRef.current.length - 1]
      const next = wordResultsRef.current.slice(0, -1)
      setWordResults(next)
      wordResultsRef.current = next
      setCurrentWordIndex(i => i - 1)
      setCurrentInput(prev)
      currentInputRef.current = prev
    }
  }

  const restart = useCallback(() => {
    const newWords = generateWords()
    setWords(newWords)
    wordsRef.current = newWords
    setTimeLeft(timeMode)
    setStatus('idle')
    setCurrentWordIndex(0)
    setCurrentInput('')
    setWordResults([])
    setStartTime(null)
    setFinalWpm(0)
    setFinalAccuracy(0)
    setLiveWpm(0)
    setLiveAccuracy(100)
    wordResultsRef.current = []
    currentInputRef.current = ''
    startTimeRef.current = null
    if (wordsContainerRef.current) wordsContainerRef.current.scrollTop = 0
    setTimeout(() => inputRef.current?.focus(), 0)
  }, [timeMode])

  const changeTimeMode = (t: number) => {
    setTimeMode(t)
    setTimeLeft(t)
    const newWords = generateWords()
    setWords(newWords)
    wordsRef.current = newWords
    setStatus('idle')
    setCurrentWordIndex(0)
    setCurrentInput('')
    setWordResults([])
    setStartTime(null)
    setFinalWpm(0)
    setFinalAccuracy(0)
    setLiveWpm(0)
    setLiveAccuracy(100)
    wordResultsRef.current = []
    currentInputRef.current = ''
    startTimeRef.current = null
    if (wordsContainerRef.current) wordsContainerRef.current.scrollTop = 0
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  const renderWord = (word: string, wordIndex: number) => {
    const isCurrent = wordIndex === currentWordIndex
    const isCompleted = wordIndex < currentWordIndex
    const typed = isCompleted ? (wordResults[wordIndex] ?? '') : (isCurrent ? currentInput : '')
    const cursorPos = isCurrent ? currentInput.length : -1

    let wordClass = 'word'
    if (isCurrent) wordClass += ' word-active'
    if (isCompleted && typed !== word) wordClass += ' word-error'

    const chars = word.split('').map((ch, ci) => {
      let cls = 'char'
      if (!isCompleted && !isCurrent) {
        cls += ' untyped'
      } else if (ci < typed.length) {
        cls += typed[ci] === ch ? ' correct' : ' incorrect'
      } else {
        cls += ' untyped'
      }
      if (isCurrent && ci === cursorPos) cls += ' caret-before'
      return <span key={ci} className={cls}>{ch}</span>
    })

    // Extra characters typed beyond word length
    const extras = (isCompleted || isCurrent) && typed.length > word.length
      ? typed.slice(word.length).split('').map((ch, ei) => {
        const isCaretPos = isCurrent && word.length + ei === cursorPos
        return <span key={`x${ei}`} className={`char extra${isCaretPos ? ' caret-before' : ''}`}>{ch}</span>
      })
      : null

    // Caret at end of word (after all chars)
    const caretAtEnd = isCurrent && cursorPos >= word.length + (extras?.length ?? 0)

    return (
      <span
        key={wordIndex}
        ref={isCurrent ? currentWordRef : undefined}
        className={wordClass}
      >
        {chars}
        {extras}
        {caretAtEnd && <span className="caret-end" />}
      </span>
    )
  }

  const correctWordsCount = wordResults.filter((t, i) => t === words[i]).length

  return (
    <div className="app" onClick={() => inputRef.current?.focus()}>
      <header className="header">
        <div className="logo">
          <span className="logo-key">Key</span>
          <span className="logo-speed">Speed</span>
        </div>
        <nav className="time-modes">
          {[15, 30, 60, 120].map(t => (
            <button
              key={t}
              className={`mode-btn${timeMode === t ? ' active' : ''}`}
              onClick={e => { e.stopPropagation(); changeTimeMode(t) }}
            >
              {t}s
            </button>
          ))}
        </nav>
      </header>

      {status !== 'finished' ? (
        <main className="main">
          <div className="live-stats">
            <div className="live-stat">
              <div className="live-val">{status === 'running' ? liveWpm : '—'}</div>
              <div className="live-label">wpm</div>
            </div>
            <div className={`timer${timeLeft <= 5 && status === 'running' ? ' timer-danger' : ''}`}>
              {timeLeft}
            </div>
            <div className="live-stat">
              <div className="live-val">{status === 'running' ? `${liveAccuracy}%` : '—'}</div>
              <div className="live-label">acc</div>
            </div>
          </div>

          <div className="words-container" ref={wordsContainerRef}>
            {words.map((word, i) => renderWord(word, i))}
          </div>

          <input
            ref={inputRef}
            className="sr-only-input"
            value={currentInput}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />

          {status === 'idle' && (
            <p className="start-hint">Click here and start typing…</p>
          )}

          <button className="restart-icon-btn" onClick={e => { e.stopPropagation(); restart() }} title="Restart (Tab)">
            ↺
          </button>
        </main>
      ) : (
        <main className="main results-main">
          <div className="results-card">
            <div className="results-row">
              <div className="result-block">
                <div className="result-val">{finalWpm}</div>
                <div className="result-label">wpm</div>
              </div>
              <div className="result-block">
                <div className="result-val">{finalAccuracy}%</div>
                <div className="result-label">accuracy</div>
              </div>
              <div className="result-block">
                <div className="result-val">{correctWordsCount}</div>
                <div className="result-label">words</div>
              </div>
              <div className="result-block">
                <div className="result-val">{timeMode}s</div>
                <div className="result-label">time</div>
              </div>
            </div>
            <button className="try-again-btn" onClick={restart}>
              Try Again ↺
            </button>
          </div>
        </main>
      )}

      <footer className="footer">
        <span>KeySpeed — a typing speed test</span>
      </footer>
    </div>
  )
}
