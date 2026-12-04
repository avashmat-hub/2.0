import { PICTURES, RING_COUNT, wrapIndex } from '../data/pictures';

export interface LoadedTexture {
  texture: WebGLTexture;
  width: number;
  height: number;
}

export class TextureManager {
  private gl: WebGL2RenderingContext;
  private textures: (LoadedTexture | null)[];
  private fallback: LoadedTexture;
  private disposed = false;

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.textures = Array.from({ length: RING_COUNT }, () => null);
    this.fallback = {
      texture: this.createSolidTexture(13, 20, 32, 255),
      width: 1,
      height: 1,
    };
  }

  /**
   * Loads all 4 local high-resolution cliff residence photos with smooth progress reporting.
   */
  public async preloadAll(
    onProgress: (progress01: number) => void
  ): Promise<void> {
    const perPhotoProgress = new Float32Array(RING_COUNT);
    const emit = () => {
      let sum = 0;
      for (let i = 0; i < RING_COUNT; i++) sum += perPhotoProgress[i];
      onProgress(sum / RING_COUNT);
    };
    emit();

    await Promise.all(
      PICTURES.map(async (pic, idx) => {
        try {
          const blob = await this.fetchWithProgress(pic.src, (frac) => {
            perPhotoProgress[idx] = frac * 0.85;
            emit();
          });
          if (this.disposed) return;

          const bitmap = await createImageBitmap(blob, {
            premultiplyAlpha: 'none',
            colorSpaceConversion: 'none',
          });
          if (this.disposed) {
            bitmap.close();
            return;
          }

          const tex = this.uploadTexture(bitmap);
          const loaded: LoadedTexture = {
            texture: tex,
            width: bitmap.width,
            height: bitmap.height,
          };
          bitmap.close();

          this.textures[idx] = loaded;
          perPhotoProgress[idx] = 1.0;
          emit();
        } catch (err) {
          console.warn(`Failed to load image ${pic.src}`, err);
          perPhotoProgress[idx] = 1.0;
          emit();
        }
      })
    );
  }

  public getTexture(index: number): LoadedTexture {
    return this.textures[wrapIndex(index)] ?? this.fallback;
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

  private uploadTexture(bitmap: ImageBitmap): WebGLTexture {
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
      bitmap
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
