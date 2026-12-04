import { PICTURES, RING_COUNT, wrapIndex } from '../data/pictures';

export interface LoadedTexture {
  texture: WebGLTexture;
  width: number;
  height: number;
}

type UploadableSource = ImageBitmap | HTMLImageElement | HTMLCanvasElement;

export class TextureManager {
  private gl: WebGL2RenderingContext;
  private textures: (LoadedTexture | null)[];
  private fallback: LoadedTexture;
  private maxTextureSize: number;
  private disposed = false;

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.textures = Array.from({ length: RING_COUNT }, () => null);
    this.maxTextureSize = Math.max(
      1024,
      gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096
    );
    this.fallback = {
      texture: this.createSolidTexture(13, 20, 32, 255),
      width: 1,
      height: 1,
    };
  }

  /**
   * Loads the opening hero texture first so the site opens quickly even on
   * slower CDN connections (e.g. GitHub Pages), while streaming the remaining
   * textures in the background.
   */
  public async preloadInitial(
    onProgress: (progress01: number) => void
  ): Promise<void> {
    onProgress(0.08);
    await this.loadSingleTexture(0, (frac) => {
      onProgress(0.08 + frac * 0.92);
    });
    onProgress(1);
  }

  public preloadRemaining(): void {
    for (let idx = 1; idx < RING_COUNT; idx++) {
      void this.loadSingleTexture(idx);
    }
  }

  public isLoaded(index: number): boolean {
    return this.textures[wrapIndex(index)] !== null;
  }

  public getLoadedCount(): number {
    let count = 0;
    for (let i = 0; i < RING_COUNT; i++) {
      if (this.textures[i] !== null) count++;
    }
    return count;
  }

  public getTexture(index: number): LoadedTexture {
    const exact = this.textures[wrapIndex(index)];
    if (exact) return exact;
    for (let i = 0; i < RING_COUNT; i++) {
      const candidate = this.textures[i];
      if (candidate) return candidate;
    }
    return this.fallback;
  }

  private resolveUrl(src: string): string {
    try {
      return new URL(src, document.baseURI).href;
    } catch {
      return src;
    }
  }

  private async loadSingleTexture(
    idx: number,
    onFrac?: (frac: number) => void
  ): Promise<void> {
    const pic = PICTURES[idx];
    if (!pic || this.disposed || this.textures[idx]) return;

    const url = this.resolveUrl(pic.src);

    try {
      const decoded = await this.decodeImage(url, onFrac);
      if (this.disposed) {
        this.releaseSource(decoded.source);
        return;
      }

      const safe = this.clampToMaxTextureSize(
        decoded.source,
        decoded.width,
        decoded.height
      );

      const tex = this.uploadTexture(safe.source);
      const loaded: LoadedTexture = {
        texture: tex,
        width: safe.width,
        height: safe.height,
      };

      if (safe.source !== decoded.source) {
        this.releaseSource(safe.source);
      }
      this.releaseSource(decoded.source);

      this.textures[idx] = loaded;
      onFrac?.(1);
    } catch (err) {
      console.warn(`Failed to load texture ${url}`, err);
      onFrac?.(1);
    }
  }

  private async decodeImage(
    url: string,
    onFrac?: (frac: number) => void
  ): Promise<{ source: UploadableSource; width: number; height: number }> {
    // Prefer fetch + createImageBitmap where supported, with full fallback to HTMLImageElement
    if (typeof createImageBitmap === 'function') {
      try {
        const blob = await this.fetchWithProgress(url, (frac) => {
          onFrac?.(frac * 0.85);
        });
        if (this.disposed) {
          throw new Error('Disposed');
        }
        let bitmap: ImageBitmap;
        try {
          bitmap = await createImageBitmap(blob, {
            premultiplyAlpha: 'none',
            colorSpaceConversion: 'none',
          });
        } catch {
          // Safari / older WebKit fallback without options object
          bitmap = await createImageBitmap(blob);
        }
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
        };
      } catch {
        if (this.disposed) throw new Error('Disposed');
        // Fall through to HTMLImageElement loader below
      }
    }

    const img = await this.loadHtmlImage(url);
    onFrac?.(0.95);
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
    };
  }

  private loadHtmlImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Image load failed: ${url}`));
      img.src = url;
    });
  }

  private clampToMaxTextureSize(
    source: UploadableSource,
    width: number,
    height: number
  ): { source: UploadableSource; width: number; height: number } {
    if (width <= this.maxTextureSize && height <= this.maxTextureSize) {
      return { source, width, height };
    }
    const scale = Math.min(
      this.maxTextureSize / width,
      this.maxTextureSize / height
    );
    const targetW = Math.max(1, Math.floor(width * scale));
    const targetH = Math.max(1, Math.floor(height * scale));

    const offscreen = document.createElement('canvas');
    offscreen.width = targetW;
    offscreen.height = targetH;
    const ctx = offscreen.getContext('2d');
    if (ctx) {
      ctx.drawImage(source, 0, 0, targetW, targetH);
      return { source: offscreen, width: targetW, height: targetH };
    }
    return { source, width, height };
  }

  private releaseSource(source: UploadableSource): void {
    if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) {
      source.close();
    }
  }

  private async fetchWithProgress(
    url: string,
    onFrac: (frac: number) => void
  ): Promise<Blob> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading ${url}`);
    }

    const totalHeader = response.headers.get('content-length');
    const total = totalHeader ? parseInt(totalHeader, 10) : 0;

    if (!response.body || !total || Number.isNaN(total)) {
      const blob = await response.blob();
      onFrac(1);
      return blob;
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        const copy = new Uint8Array(new ArrayBuffer(value.byteLength));
        copy.set(value);
        chunks.push(copy);
        received += value.byteLength;
        onFrac(Math.min(1, received / total));
      }
    }

    const contentType =
      response.headers.get('content-type') || 'application/octet-stream';
    return new Blob(chunks, { type: contentType });
  }

  private uploadTexture(source: UploadableSource): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture();
    if (!tex) throw new Error('Failed to create WebGL texture');

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      source
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return tex;
  }

  private createSolidTexture(
    r: number,
    g: number,
    b: number,
    a: number
  ): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture();
    if (!tex) throw new Error('Failed to create fallback texture');
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([r, g, b, a])
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return tex;
  }

  public dispose(): void {
    this.disposed = true;
    const gl = this.gl;
    for (const item of this.textures) {
      if (item) gl.deleteTexture(item.texture);
    }
    this.textures = [];
    gl.deleteTexture(this.fallback.texture);
  }
}
