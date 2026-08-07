import { useEffect, useMemo, useState, type CSSProperties } from 'react'

type Script = 'kai' | 'xing' | 'cao' | 'xingcao' | 'bang' | 'li' | 'wei'
/** 入场：洇墨 / 落笔 / 升烟 / 凝露 */
type EnterMode = 'ink' | 'brush' | 'rise' | 'dew'
/** 退场：风沙 / 化雾 / 沉纸 / 飞散 */
type ExitMode = 'sand' | 'mist' | 'sink' | 'scatter'

interface Verse {
  script: Script
  lines: string[]
  author: string
}

const VERSES: Verse[] = [
  { script: 'kai', lines: ['空山新雨后', '天气晚来秋'], author: '王维' },
  { script: 'xing', lines: ['孤帆远影碧空尽', '唯见长江天际流'], author: '李白' },
  { script: 'cao', lines: ['大江东去', '浪淘尽', '千古风流人物'], author: '苏轼' },
  { script: 'xingcao', lines: ['采菊东篱下', '悠然见南山'], author: '陶渊明' },
  { script: 'bang', lines: ['会当凌绝顶', '一览众山小'], author: '杜甫' },
  { script: 'li', lines: ['海上生明月', '天涯共此时'], author: '张九龄' },
  { script: 'wei', lines: ['春眠不觉晓', '处处闻啼鸟'], author: '孟浩然' },
  { script: 'kai', lines: ['落霞与孤鹜齐飞', '秋水共长天一色'], author: '王勃' },
  { script: 'xing', lines: ['两岸猿声啼不住', '轻舟已过万重山'], author: '李白' },
  { script: 'cao', lines: ['山高月小', '水落石出'], author: '苏轼' },
  { script: 'li', lines: ['千山鸟飞绝', '万径人踪灭'], author: '柳宗元' },
  { script: 'bang', lines: ['明月松间照', '清泉石上流'], author: '王维' },
  { script: 'wei', lines: ['停车坐爱枫林晚', '霜叶红于二月花'], author: '杜牧' },
  { script: 'xingcao', lines: ['独坐幽篁里', '弹琴复长啸'], author: '王维' },
  { script: 'kai', lines: ['欲穷千里目', '更上一层楼'], author: '王之涣' },
  { script: 'xing', lines: ['莫听穿林打叶声', '何妨吟啸且徐行'], author: '苏轼' },
]

const ENTER_MODES: EnterMode[] = ['ink', 'brush', 'rise', 'dew']
const EXIT_MODES: ExitMode[] = ['sand', 'mist', 'sink', 'scatter']

const CHAR_MS = 340
const HOLD_AFTER_MS = 3200

const EXIT_MS: Record<ExitMode, number> = {
  sand: 2200,
  mist: 2600,
  sink: 2000,
  scatter: 2300,
}

function charStyle(idx: number): CSSProperties {
  const dx = ((idx * 17) % 9) - 4
  const dy = -((idx * 13) % 7) - 2
  const rot = ((idx * 11) % 11) - 5
  return {
    '--i': idx,
    '--dx': `${dx * 14}px`,
    '--dy': `${dy * 10}px`,
    '--rot': `${rot * 6}deg`,
  } as CSSProperties
}

export function InkCalligraphy() {
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(0)
  const [phase, setPhase] = useState<'typing' | 'hold' | 'out'>('typing')

  const verse = VERSES[index]
  const enter = ENTER_MODES[index % ENTER_MODES.length]
  const exit = EXIT_MODES[index % EXIT_MODES.length]

  const totalChars = useMemo(
    () => verse.lines.reduce((n, line) => n + line.length, 0),
    [verse],
  )

  useEffect(() => {
    setRevealed(0)
    setPhase('typing')
  }, [index])

  useEffect(() => {
    if (phase !== 'typing') return
    if (revealed >= totalChars) {
      setPhase('hold')
      return
    }
    const t = window.setTimeout(() => setRevealed((n) => n + 1), CHAR_MS)
    return () => window.clearTimeout(t)
  }, [phase, revealed, totalChars])

  useEffect(() => {
    if (phase !== 'hold') return
    const t = window.setTimeout(() => setPhase('out'), HOLD_AFTER_MS)
    return () => window.clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (phase !== 'out') return
    const t = window.setTimeout(() => {
      setIndex((i) => (i + 1) % VERSES.length)
    }, EXIT_MS[exit])
    return () => window.clearTimeout(t)
  }, [phase, exit])

  let cursor = 0

  return (
    <div
      className={`ink-calligraphy script-${verse.script} enter-${enter} exit-${exit} is-${phase}`}
    >
      <div className="ink-verse">
        {verse.lines.map((line) => {
          const start = cursor
          cursor += line.length
          return (
            <p key={`${index}-${start}-${line}`}>
              {line.split('').map((ch, i) => {
                const idx = start + i
                return (
                  <span
                    key={`${idx}-${ch}`}
                    className={`ink-char ${idx < revealed ? 'is-on' : ''}`}
                    style={charStyle(idx)}
                  >
                    {ch}
                  </span>
                )
              })}
            </p>
          )
        })}
      </div>
      <span
        className={`ink-author ${revealed >= totalChars ? 'is-on' : ''}`}
        style={charStyle(totalChars + 2)}
      >
        {verse.author}
      </span>
    </div>
  )
}
