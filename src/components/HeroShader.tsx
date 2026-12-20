import { Mesh, Program, Renderer, Triangle } from 'ogl'
import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { prefersReducedMotion } from '../lib/gsap'

interface HeroShaderProps {
  beamProgressRef: MutableRefObject<number>
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform float uBeamProgress;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 st = vec2(uv.x * aspect, uv.y);

    // Abstract soft skin-toned surface contours (no face, no figure)
    float t = uTime * 0.08;
    float n1 = fbm(st * 1.35 + vec2(t, -t * 0.6));
    float n2 = fbm(st * 2.4 - vec2(n1 * 0.65, t * 0.4));
    float surface = smoothstep(0.22, 0.82, n1 * 0.55 + n2 * 0.45);

    vec3 plumInk = vec3(0.137, 0.078, 0.098);     // #231419
    vec3 warmUmber = vec3(0.325, 0.165, 0.155);   // deep warm skin-tone shadow
    vec3 clayTone = vec3(0.659, 0.122, 0.196);    // #A81F32
    vec3 apricot = vec3(0.949, 0.706, 0.549);     // #F2B48C
    vec3 porcelain = vec3(0.953, 0.925, 0.894);   // #F3ECE4

    vec3 base = mix(plumInk, warmUmber, surface * 0.72);
    base = mix(base, clayTone, smoothstep(0.55, 0.95, surface) * 0.35);

    // Sweeping warm light band, attracted to cursor on desktop
    float sweepX = 0.55 + 0.28 * sin(uTime * 0.35);
    float targetX = mix(sweepX, uMouse.x, uMouseActive * 0.85);
    float targetY = mix(0.5, uMouse.y, uMouseActive * 0.45);

    // As user scrolls, the light band narrows and aligns to the left-margin beam
    float beamX = mix(targetX, 0.025, smoothstep(0.0, 0.92, uBeamProgress));
    float bandWidth = mix(0.26, 0.007, pow(clamp(uBeamProgress, 0.0, 1.0), 0.75));

    // Slight diagonal tilt when wide, straightening to vertical as it becomes the beam
    float tilt = mix(0.16, 0.0, uBeamProgress);
    float dist = abs((uv.x - beamX) + (uv.y - targetY) * tilt);

    float band = exp(-(dist * dist) / max(bandWidth * bandWidth, 0.00004));
    float core = exp(-(dist * dist) / max((bandWidth * 0.22) * (bandWidth * 0.22), 0.000008));

    // Soft vertical falloff only when wide; full height when narrowed into beam
    float vMask = mix(
      smoothstep(0.0, 0.35, uv.y) * smoothstep(1.0, 0.55, uv.y) * 0.75 + 0.25,
      1.0,
      uBeamProgress
    );

    vec3 lightColor = mix(clayTone, apricot, 0.75);
    vec3 col = base;
    col += lightColor * band * vMask * (0.48 + 0.2 * surface);
    col += porcelain * core * vMask * mix(0.18, 0.52, uBeamProgress);

    // Fine tactile grain
    float grain = (hash(gl_FragCoord.xy + fract(uTime) * 120.0) - 0.5) * 0.032;
    col += grain;

    // Keep left side darker under headline for high text contrast
    float textReadability = smoothstep(0.0, 0.55, uv.x) * 0.3 + 0.7;
    col = mix(plumInk, col, mix(textReadability, 1.0, uBeamProgress * 0.5));

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`

function shouldUseFallback(): boolean {
  if (typeof window === 'undefined') return true
  if (prefersReducedMotion()) return true

  const nav = navigator as Navigator & { deviceMemory?: number }
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2
  const lowCores =
    typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2
  const smallScreen = window.innerWidth < 480 && lowCores

  if (lowMemory || smallScreen) return true

  try {
    const testCanvas = document.createElement('canvas')
    const gl =
      testCanvas.getContext('webgl2') ||
      testCanvas.getContext('webgl') ||
      testCanvas.getContext('experimental-webgl')
    return !gl
  } catch {
    return true
  }
}

export function HeroShader({ beamProgressRef }: HeroShaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [useFallback, setUseFallback] = useState<boolean>(() =>
    shouldUseFallback(),
  )

  useEffect(() => {
    if (useFallback) return
    const container = containerRef.current
    if (!container) return

    let renderer: Renderer | null = null
    let rafId = 0

    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 1.5),
        alpha: false,
        antialias: false,
      })
    } catch {
      setUseFallback(true)
      return
    }

    const gl = renderer.gl
    const canvas = gl.canvas as HTMLCanvasElement
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.appendChild(canvas)

    const geometry = new Triangle(gl)
    const targetMouse = { x: 0.62, y: 0.48, active: 0 }
    const currentMouse = { x: 0.62, y: 0.48, active: 0 }

    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uResolution: {
          value: [container.clientWidth || 1, container.clientHeight || 1],
        },
        uMouse: { value: [currentMouse.x, currentMouse.y] },
        uMouseActive: { value: 0 },
        uBeamProgress: { value: 0 },
      },
    })

    const mesh = new Mesh(gl, { geometry, program })

    const resize = () => {
      if (!renderer || !container) return
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      renderer.setSize(w, h)
      program.uniforms.uResolution.value = [w, h]
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    const onPointerMove = (e: PointerEvent) => {
      if (!isFinePointer) return
      const rect = container.getBoundingClientRect()
      targetMouse.x = (e.clientX - rect.left) / Math.max(rect.width, 1)
      targetMouse.y = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1)
      targetMouse.active = 1
    }

    const onPointerLeave = () => {
      targetMouse.active = 0
    }

    if (isFinePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('pointerleave', onPointerLeave, { passive: true })
    }

    const start = performance.now()
    const tick = (now: number) => {
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.06
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.06
      currentMouse.active += (targetMouse.active - currentMouse.active) * 0.05

      program.uniforms.uTime.value = (now - start) * 0.001
      program.uniforms.uMouse.value = [currentMouse.x, currentMouse.y]
      program.uniforms.uMouseActive.value = currentMouse.active
      program.uniforms.uBeamProgress.value = beamProgressRef.current

      renderer?.render({ scene: mesh })
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      if (isFinePointer) {
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerleave', onPointerLeave)
      }
      if (canvas.parentNode === container) {
        container.removeChild(canvas)
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [useFallback, beamProgressRef])

  if (useFallback) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(62% 78% at 72% 48%, rgba(242, 180, 140, 0.24) 0%, rgba(168, 84, 63, 0.22) 34%, rgba(35, 20, 25, 0.96) 78%, #231419 100%)',
        }}
      />
    )
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none mix-blend-screen opacity-80"
    />
  )
}
