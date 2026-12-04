import {
  getInterpolatedHeight,
  getNextPictureIndex,
  getPrimaryPictureIndex,
  PICTURES,
  RING_COUNT,
  wrapIndex,
} from '../data/pictures';
import {
  createProgram,
  FULLSCREEN_VERTEX_SHADER,
  SHOWCASE_FRAGMENT_SHADER,
} from './shaders';
import { TextureManager } from './TextureManager';

export interface DiveCallbacks {
  onLoadProgress: (progress01: number) => void;
  onReady: () => void;
  onChapterChange: (chapterIndex: number) => void;
  onNextPictureChange: (pictureIndex: number) => void;
  onHeightFrame: (heightMeters: number) => void;
  onFirstInteract: () => void;
}

export const INITIAL_T = 0.04;
const DRIFT_SPEED = 0.092;
const MAX_SPEED = 3.0;
const FAST_DECAY = 1.6;
const SLOW_DECAY = 0.8;

export class InfiniteDiveEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private textures: TextureManager;
  private callbacks: DiveCallbacks;

  private program: WebGLProgram;
  private vao: WebGLVertexArrayObject;

  // Uniforms
  private uResolution: WebGLUniformLocation | null;
  private uF: WebGLUniformLocation | null;
  private uTime: WebGLUniformLocation | null;
  private uSpeed: WebGLUniformLocation | null;
  private uReducedMotion: WebGLUniformLocation | null;
  private uPointer: WebGLUniformLocation | null;
  private uTexA: WebGLUniformLocation | null;
  private uTexB: WebGLUniformLocation | null;
  private uSizeA: WebGLUniformLocation | null;
  private uSizeB: WebGLUniformLocation | null;
  private uPanA: WebGLUniformLocation | null;
  private uPanB: WebGLUniformLocation | null;
  private uHearthA: WebGLUniformLocation | null;
  private uHearthIntensityA: WebGLUniformLocation | null;
  private uHearthB: WebGLUniformLocation | null;
  private uHearthIntensityB: WebGLUniformLocation | null;
  private uSnow: WebGLUniformLocation | null;

  // Motion state
  private t = INITIAL_T;
  private velocity = DRIFT_SPEED;
  private smoothedAbsSpeed = DRIFT_SPEED;
  private driftDir: 1 | -1 = 1;
  private paused = false;
  private reducedMotion = false;
  private hasInteracted = false;

  // Subtle pointer parallax
  private pointerTargetX = 0;
  private pointerTargetY = 0;
  private pointerX = 0;
  private pointerY = 0;

  // Smooth jump state
  private jumpActive = false;
  private jumpStartT = INITIAL_T;
  private jumpTargetT = INITIAL_T;
  private jumpStartMs = 0;
  private jumpDurationMs = 950;

  // Tracked UI state
  private lastChapterIndex = -1;
  private lastNextPictureIndex = -1;

  // Loop
  private rafId = 0;
  private lastFrameMs = 0;
  private startMs = 0;
  private ready = false;
  private isVisible = true;
  private disposed = false;

  private reducedMotionQuery: MediaQueryList;
  private handleReducedMotionChange: (e: MediaQueryListEvent) => void;

  constructor(canvas: HTMLCanvasElement, callbacks: DiveCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      throw new Error('WebGL 2 is required to view SKY RIFT');
    }
    this.gl = gl;

    this.program = createProgram(
      gl,
      FULLSCREEN_VERTEX_SHADER,
      SHOWCASE_FRAGMENT_SHADER
    );
    const vao = gl.createVertexArray();
    if (!vao) throw new Error('Failed to create VAO');
    this.vao = vao;

    this.uResolution = gl.getUniformLocation(this.program, 'u_resolution');
    this.uF = gl.getUniformLocation(this.program, 'u_f');
    this.uTime = gl.getUniformLocation(this.program, 'u_time');
    this.uSpeed = gl.getUniformLocation(this.program, 'u_speed');
    this.uReducedMotion = gl.getUniformLocation(
      this.program,
      'u_reducedMotion'
    );
    this.uPointer = gl.getUniformLocation(this.program, 'u_pointer');
    this.uTexA = gl.getUniformLocation(this.program, 'u_texA');
    this.uTexB = gl.getUniformLocation(this.program, 'u_texB');
    this.uSizeA = gl.getUniformLocation(this.program, 'u_sizeA');
    this.uSizeB = gl.getUniformLocation(this.program, 'u_sizeB');
    this.uPanA = gl.getUniformLocation(this.program, 'u_panA');
    this.uPanB = gl.getUniformLocation(this.program, 'u_panB');
    this.uHearthA = gl.getUniformLocation(this.program, 'u_hearthA');
    this.uHearthIntensityA = gl.getUniformLocation(
      this.program,
      'u_hearthIntensityA'
    );
    this.uHearthB = gl.getUniformLocation(this.program, 'u_hearthB');
    this.uHearthIntensityB = gl.getUniformLocation(
      this.program,
      'u_hearthIntensityB'
    );
    this.uSnow = gl.getUniformLocation(this.program, 'u_snow');

    gl.useProgram(this.program);
    gl.uniform1i(this.uTexA, 0);
    gl.uniform1i(this.uTexB, 1);

    this.textures = new TextureManager(gl);

    this.reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );
    this.reducedMotion = this.reducedMotionQuery.matches;
    if (this.reducedMotion) {
      this.velocity = 0;
      this.smoothedAbsSpeed = 0;
    }
    this.handleReducedMotionChange = (e: MediaQueryListEvent) => {
      this.reducedMotion = e.matches;
      if (this.reducedMotion) {
        this.velocity = 0;
        this.smoothedAbsSpeed = 0;
      }
    };
    this.reducedMotionQuery.addEventListener(
      'change',
      this.handleReducedMotionChange
    );

    this.resize();
  }

  public async start(): Promise<void> {
    await this.textures.preloadInitial((progress01) => {
      this.callbacks.onLoadProgress(progress01);
    });

    if (this.disposed) return;

    // Stream remaining 3 interior spaces in the background
    this.textures.preloadRemaining();

    this.ready = true;
    this.startMs = performance.now();
    this.lastFrameMs = this.startMs;

    this.syncDiscreteCallbacks();
    this.callbacks.onHeightFrame(getInterpolatedHeight(this.t));
    this.renderFrame(this.startMs);
    this.callbacks.onReady();

    this.rafId = requestAnimationFrame(this.loop);
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width || window.innerWidth);
    const cssH = Math.max(1, rect.height || window.innerHeight);

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    while (dpr > 0.5 && cssW * dpr * (cssH * dpr) > 9_500_000) {
      dpr = Math.max(0.5, Math.round((dpr - 0.25) * 4) / 4);
    }

    const deviceW = Math.max(1, Math.round(cssW * dpr));
    const deviceH = Math.max(1, Math.round(cssH * dpr));

    if (this.canvas.width !== deviceW || this.canvas.height !== deviceH) {
      this.canvas.width = deviceW;
      this.canvas.height = deviceH;
    }
  }

  public setVisible(visible: boolean): void {
    if (this.isVisible === visible) return;
    this.isVisible = visible;
    if (visible && this.ready && !this.disposed) {
      this.lastFrameMs = performance.now();
      cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame(this.loop);
    } else if (!visible) {
      cancelAnimationFrame(this.rafId);
    }
  }

  public setPointerNormalized(nx: number, ny: number): void {
    this.pointerTargetX = Math.max(-1, Math.min(1, nx));
    this.pointerTargetY = Math.max(-1, Math.min(1, ny));
  }

  public applyPush(deltaSpeed: number, countsAsInteraction = true): void {
    if (!this.ready || deltaSpeed === 0) return;

    this.jumpActive = false;

    if (countsAsInteraction) {
      this.markInteracted();
    }

    if (Math.abs(deltaSpeed) >= 0.002) {
      this.driftDir = deltaSpeed > 0 ? 1 : -1;
    }

    this.velocity = Math.max(
      -MAX_SPEED,
      Math.min(MAX_SPEED, this.velocity + deltaSpeed)
    );
  }

  public applyWheel(deltaY: number, deltaMode: number): void {
    if (!this.ready) return;
    let px = deltaY;
    if (deltaMode === 1) {
      px *= 16;
    } else if (deltaMode === 2) {
      px *= window.innerHeight;
    }
    const clamped = Math.max(-240, Math.min(240, px));
    if (clamped === 0) return;
    this.applyPush(clamped * 0.0022, true);
  }

  public applyDragDelta(deltaUpwardPx: number): void {
    if (!this.ready || deltaUpwardPx === 0) return;
    this.applyPush(deltaUpwardPx * 0.008, true);
  }

  public togglePause(): void {
    if (!this.ready) return;
    this.markInteracted();
    this.paused = !this.paused;
    if (this.paused) {
      this.jumpActive = false;
    }
  }

  public clickNextCard(): void {
    if (!this.ready) return;
    // Smooth forward impulse carrying the optical tunnel ~1 space forward
    this.applyPush(1.5, true);
  }

  public glideToPicture(pictureIndex: number, offset = 0.04): void {
    if (!this.ready) return;
    this.markInteracted();

    const currentWrapped = ((this.t % RING_COUNT) + RING_COUNT) % RING_COUNT;
    const targetWrapped = wrapIndex(pictureIndex) + offset;
    let delta = targetWrapped - currentWrapped;
    if (delta > RING_COUNT / 2) delta -= RING_COUNT;
    if (delta < -RING_COUNT / 2) delta += RING_COUNT;

    this.jumpStartT = this.t;
    this.jumpTargetT = this.t + delta;
    this.jumpStartMs = performance.now();
    this.jumpDurationMs = Math.min(1450, Math.max(760, Math.abs(delta) * 580));
    this.jumpActive = true;
    if (Math.abs(delta) > 0.01) {
      this.driftDir = delta >= 0 ? 1 : -1;
    }
  }

  public getCurrentPictureIndex(): number {
    return getPrimaryPictureIndex(this.t);
  }

  private markInteracted(): void {
    if (!this.hasInteracted) {
      this.hasInteracted = true;
      this.callbacks.onFirstInteract();
    }
  }

  private loop = (nowMs: number): void => {
    if (this.disposed || !this.isVisible) return;

    const rawDt = Math.max(0.0005, (nowMs - this.lastFrameMs) / 1000);
    const dt = Math.min(0.05, rawDt);
    this.lastFrameMs = nowMs;

    const pLerp = 1 - Math.exp(-3.5 * dt);
    this.pointerX += (this.pointerTargetX - this.pointerX) * pLerp;
    this.pointerY += (this.pointerTargetY - this.pointerY) * pLerp;

    if (this.jumpActive) {
      const progress = Math.min(
        1,
        (nowMs - this.jumpStartMs) / this.jumpDurationMs
      );
      const ease =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      const prevT = this.t;
      this.t = this.jumpStartT + (this.jumpTargetT - this.jumpStartT) * ease;
      this.velocity = (this.t - prevT) / Math.max(dt, 0.001);
      if (progress >= 1) {
        this.jumpActive = false;
        this.velocity =
          this.reducedMotion || this.paused ? 0 : this.driftDir * DRIFT_SPEED;
      }
    } else {
      const targetV =
        this.reducedMotion || this.paused ? 0 : this.driftDir * DRIFT_SPEED;

      const isFaster = Math.abs(this.velocity) > Math.abs(targetV) + 0.0001;
      const rate = isFaster ? FAST_DECAY : SLOW_DECAY;
      this.velocity =
        targetV + (this.velocity - targetV) * Math.exp(-rate * dt);

      if (targetV === 0 && Math.abs(this.velocity) < 0.0002) {
        this.velocity = 0;
      }

      const nextK = wrapIndex(Math.floor(this.t) + 1);
      const nextReady = this.textures.isLoaded(nextK);
      const frac = this.t - Math.floor(this.t);
      if (nextReady || this.velocity < 0 || frac < 0.34) {
        this.t += this.velocity * dt;
      }
    }

    // Smooth speed envelope for silky optical motion-blur response
    const speedLerp = 1 - Math.exp(-7.0 * dt);
    this.smoothedAbsSpeed +=
      (Math.abs(this.velocity) - this.smoothedAbsSpeed) * speedLerp;

    this.syncDiscreteCallbacks();
    this.callbacks.onHeightFrame(getInterpolatedHeight(this.t));
    this.renderFrame(nowMs);

    this.rafId = requestAnimationFrame(this.loop);
  };

  private syncDiscreteCallbacks(): void {
    const primaryIdx = getPrimaryPictureIndex(this.t);
    const chapterIdx = PICTURES[primaryIdx].chapterIndex;
    if (chapterIdx !== this.lastChapterIndex) {
      this.lastChapterIndex = chapterIdx;
      this.callbacks.onChapterChange(chapterIdx);
    }

    const nextIdx = getNextPictureIndex(this.t);
    if (nextIdx !== this.lastNextPictureIndex) {
      this.lastNextPictureIndex = nextIdx;
      this.callbacks.onNextPictureChange(nextIdx);
    }
  }

  private renderFrame(nowMs: number): void {
    const gl = this.gl;

    const k = Math.floor(this.t);
    const f = this.t - k;
    const idxA = wrapIndex(k);
    const idxB = wrapIndex(k + 1);

    const picA = PICTURES[idxA];
    const picB = PICTURES[idxB];
    const texA = this.textures.getTexture(idxA);
    const texB = this.textures.getTexture(idxB);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);

    gl.uniform2f(this.uResolution, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.uF, f);
    gl.uniform1f(this.uTime, (nowMs - this.startMs) * 0.001);
    gl.uniform1f(this.uSpeed, this.smoothedAbsSpeed);
    gl.uniform1f(this.uReducedMotion, this.reducedMotion ? 1.0 : 0.0);
    gl.uniform2f(this.uPointer, this.pointerX, this.pointerY);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texA.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texB.texture);

    gl.uniform2f(this.uSizeA, texA.width, texA.height);
    gl.uniform2f(this.uSizeB, texB.width, texB.height);

    gl.uniform4f(
      this.uPanA,
      picA.pan.startX,
      picA.pan.startY,
      picA.pan.endX,
      picA.pan.endY
    );
    gl.uniform4f(
      this.uPanB,
      picB.pan.startX,
      picB.pan.startY,
      picB.pan.endX,
      picB.pan.endY
    );

    if (picA.hearth) {
      gl.uniform4f(
        this.uHearthA,
        picA.hearth.x,
        picA.hearth.y,
        picA.hearth.radiusX,
        picA.hearth.radiusY
      );
      gl.uniform1f(this.uHearthIntensityA, picA.hearth.intensity);
    } else {
      gl.uniform4f(this.uHearthA, 0, 0, 1, 1);
      gl.uniform1f(this.uHearthIntensityA, 0);
    }

    if (picB.hearth) {
      gl.uniform4f(
        this.uHearthB,
        picB.hearth.x,
        picB.hearth.y,
        picB.hearth.radiusX,
        picB.hearth.radiusY
      );
      gl.uniform1f(this.uHearthIntensityB, picB.hearth.intensity);
    } else {
      gl.uniform4f(this.uHearthB, 0, 0, 1, 1);
      gl.uniform1f(this.uHearthIntensityB, 0);
    }

    gl.uniform2f(this.uSnow, picA.snowAtmosphere, picB.snowAtmosphere);

    gl.bindVertexArray(this.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.reducedMotionQuery.removeEventListener(
      'change',
      this.handleReducedMotionChange
    );
    this.textures.dispose();
    this.gl.deleteProgram(this.program);
    this.gl.deleteVertexArray(this.vao);
  }
}
