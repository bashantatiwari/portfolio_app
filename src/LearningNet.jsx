import { useEffect, useRef } from 'react'

/*
  A real neural network (2 → 5 → 5 → 1) learning in the visitor's browser.
  Left: the dataset and the network's live decision boundary.
  Right: the network itself. Line thickness = weight size, solid = positive,
  dashed = negative, filled neurons = activations for the circled sample.
  When it has learned a dataset, it starts again on a new one.
*/
const HEIGHT = 180
const ARCH = [2, 5, 5, 1]
const GRID = 26

const rnd = (a, b) => a + Math.random() * (b - a)

const DATASETS = {
  circle: () => {
    const r = Math.random() < 0.5 ? rnd(0, 0.42) : rnd(0.62, 0.95)
    const t = rnd(0, Math.PI * 2)
    return [r * Math.cos(t), r * Math.sin(t), r < 0.5 ? 1 : 0]
  },
  xor: () => {
    let x = rnd(-1, 1), y = rnd(-1, 1)
    x += Math.sign(x) * 0.08
    y += Math.sign(y) * 0.08
    return [x * 0.9, y * 0.9, x * y > 0 ? 1 : 0]
  },
  moons: () => {
    const t = rnd(0, Math.PI), n = () => rnd(-0.08, 0.08)
    return Math.random() < 0.5
      ? [Math.cos(t) * 0.6 - 0.25 + n(), Math.sin(t) * 0.6 - 0.2 + n(), 1]
      : [0.6 - Math.cos(t) * 0.6 - 0.35 + n(), 0.15 - Math.sin(t) * 0.6 + n(), 0]
  },
  clusters: () => {
    const k = Math.random() < 0.5, c = k ? 0.42 : -0.42
    return [c + rnd(-0.35, 0.35), c + rnd(-0.35, 0.35), k ? 1 : 0]
  },
}

/* ---------- a tiny MLP with manual backprop ---------- */
const createModel = (previous) => {
  const names = Object.keys(DATASETS).filter((n) => n !== previous)
  const name = names[Math.floor(Math.random() * names.length)]
  const W = [], b = []
  for (let l = 0; l < ARCH.length - 1; l++) {
    const n = ARCH[l], m = ARCH[l + 1]
    W.push(Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(-1, 1) * Math.sqrt(3 / n))))
    b.push(Array(m).fill(0))
  }
  return { name, data: Array.from({ length: 110 }, DATASETS[name]), W, b, epoch: 0, loss: 1 }
}

const forward = (m, input) => {
  const a = [input]
  for (let l = 0; l < m.W.length; l++) {
    const last = l === m.W.length - 1, prev = a[l]
    a.push(
      m.W[l].map((row, j) => {
        let z = m.b[l][j]
        for (let i = 0; i < prev.length; i++) z += row[i] * prev[i]
        return last ? 1 / (1 + Math.exp(-z)) : Math.tanh(z)
      })
    )
  }
  return a
}

const trainStep = (m, lr = 0.25) => {
  const gW = m.W.map((W) => W.map((r) => r.map(() => 0)))
  const gb = m.b.map((b) => b.map(() => 0))
  let loss = 0
  for (const [x, y, t] of m.data) {
    const a = forward(m, [x, y]), o = a[a.length - 1][0]
    loss -= t * Math.log(o + 1e-9) + (1 - t) * Math.log(1 - o + 1e-9)
    let delta = [o - t] // sigmoid + cross-entropy
    for (let l = m.W.length - 1; l >= 0; l--) {
      const prev = a[l], next = Array(prev.length).fill(0)
      for (let j = 0; j < delta.length; j++) {
        gb[l][j] += delta[j]
        for (let i = 0; i < prev.length; i++) {
          gW[l][j][i] += delta[j] * prev[i]
          next[i] += m.W[l][j][i] * delta[j]
        }
      }
      delta = next.map((v, i) => v * (1 - prev[i] * prev[i])) // tanh'
    }
  }
  const N = m.data.length
  for (let l = 0; l < m.W.length; l++)
    for (let j = 0; j < m.W[l].length; j++) {
      m.b[l][j] -= (lr * gb[l][j]) / N
      for (let i = 0; i < m.W[l][j].length; i++) m.W[l][j][i] -= (lr * gW[l][j][i]) / N
    }
  m.loss = loss / N
  m.epoch++
}

const LearningNet = () => {
  const canvasRef = useRef(null)
  const captionRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const caption = captionRef.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')

    let model = createModel()
    let hold = 0, probe = 0, probeAt = 0, raf = 0, last = 0
    let running = false, visible = true, colors = {}, W = 0

    const readColors = () => {
      const s = getComputedStyle(document.documentElement)
      colors = {
        fg: s.getPropertyValue('--fg').trim(),
        faint: s.getPropertyValue('--faint').trim(),
        line: s.getPropertyValue('--line').trim(),
        bg: s.getPropertyValue('--bg').trim(),
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas.getBoundingClientRect().width
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(HEIGHT * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const circle = (x, y, r, fill, stroke) => {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      if (fill) { ctx.fillStyle = fill; ctx.fill() }
      if (stroke) { ctx.lineWidth = 1; ctx.strokeStyle = stroke; ctx.stroke() }
    }

    const draw = (now) => {
      const c = colors, H = HEIGHT
      ctx.clearRect(0, 0, W, H)

      // dataset + decision boundary
      const S = H - 10, top = 5, cell = S / GRID, px = (v) => ((v + 1) / 2) * S
      ctx.fillStyle = c.fg
      for (let i = 0; i < GRID; i++)
        for (let j = 0; j < GRID; j++) {
          const o = forward(model, [((i + 0.5) / GRID) * 2 - 1, ((j + 0.5) / GRID) * 2 - 1]).pop()[0]
          ctx.globalAlpha = 0.03 + 0.3 * o
          const cx = Math.round(i * cell), cy = Math.round(top + j * cell)
          ctx.fillRect(cx, cy, Math.round((i + 1) * cell) - cx, Math.round(top + (j + 1) * cell) - cy)
        }
      ctx.globalAlpha = 1
      ctx.strokeStyle = c.line
      ctx.lineWidth = 1
      ctx.strokeRect(0.5, top + 0.5, S - 1, S - 1)
      for (const [x, y, t] of model.data) circle(px(x), top + px(y), 2.4, t ? c.fg : c.bg, t ? null : c.fg)

      if (now - probeAt > 900) {
        probe = Math.floor(Math.random() * model.data.length)
        probeAt = now
      }
      const sample = model.data[probe]
      circle(px(sample[0]), top + px(sample[1]), 6.5, null, c.fg)

      // the network
      const acts = forward(model, [sample[0], sample[1]])
      const x0 = S + 48, x1 = W - 14, y0 = 14, y1 = H - 14
      const nodes = ARCH.map((n, l) =>
        Array.from({ length: n }, (_, i) => ({
          x: x0 + (l * (x1 - x0)) / (ARCH.length - 1),
          y: y0 + ((i + 0.5) * (y1 - y0)) / n,
        }))
      )
      for (let l = 0; l < model.W.length; l++)
        for (let j = 0; j < model.W[l].length; j++)
          for (let i = 0; i < model.W[l][j].length; i++) {
            const w = model.W[l][j][i], a = nodes[l][i], b = nodes[l + 1][j]
            ctx.lineWidth = Math.min(3.2, 0.4 + Math.abs(w) * 0.9)
            ctx.strokeStyle = w > 0 ? c.fg : c.faint
            ctx.globalAlpha = Math.min(0.85, 0.18 + Math.abs(w) * 0.3)
            ctx.setLineDash(w > 0 ? [] : [3, 3])
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
      ctx.setLineDash([])
      ctx.globalAlpha = 1
      nodes.forEach((layer, l) =>
        layer.forEach((n, i) => {
          circle(n.x, n.y, 6, c.bg, c.fg)
          if (l > 0) {
            ctx.globalAlpha = Math.min(1, Math.abs(acts[l][i]))
            circle(n.x, n.y, 6, c.fg)
            ctx.globalAlpha = 1
          }
        })
      )

      caption.textContent =
        `live training · data: ${model.name} · epoch ${model.epoch} · loss ${model.loss.toFixed(3)}` +
        (hold > 0 ? ' · learned ✓' : '')
    }

    const loop = (now) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      if (hold > 0) {
        hold -= dt
        if (hold <= 0) model = createModel(model.name)
      } else {
        trainStep(model)
        if (model.loss < 0.07 || model.epoch > 1800) hold = 2.5
      }
      draw(now)
      raf = requestAnimationFrame(loop)
    }

    const start = () => {
      if (running || !visible || document.hidden || reduce.matches) return
      running = true
      last = 0
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    // reduced motion: show a fully trained network, standing still
    const drawStill = () => {
      if (running) return
      if (model.epoch === 0) for (let k = 0; k < 1200; k++) trainStep(model)
      draw(performance.now())
    }

    const onScheme = () => { readColors(); drawStill() }
    const onReduce = () => (reduce.matches ? (stop(), drawStill()) : start())
    const onVisibility = () => (document.hidden ? stop() : start())
    const themeObserver = new MutationObserver(onScheme)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const ro = new ResizeObserver(() => { resize(); drawStill() })
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      visible ? start() : stop()
    })

    readColors()
    resize()
    ro.observe(canvas)
    io.observe(canvas)
    scheme.addEventListener('change', onScheme)
    reduce.addEventListener('change', onReduce)
    document.addEventListener('visibilitychange', onVisibility)
    start()
    drawStill()

    return () => {
      stop()
      themeObserver.disconnect()
      ro.disconnect()
      io.disconnect()
      scheme.removeEventListener('change', onScheme)
      reduce.removeEventListener('change', onReduce)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <figure>
      <canvas
        ref={canvasRef}
        role='img'
        aria-label='A small neural network learning to separate two groups of points, live in the browser'
        className='block w-full'
        style={{ height: HEIGHT }}
      />
      <figcaption
        ref={captionRef}
        aria-live='off'
        className='mt-2.5 font-mono text-xs leading-relaxed text-faint'
      >
        live training
      </figcaption>
    </figure>
  )
}

export default LearningNet
