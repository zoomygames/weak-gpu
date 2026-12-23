/**
 * Guess whether a visitor's graphics chip is too weak for your full 3D scene, before you create the real renderer.
 *
 * ```ts
 * import { isWeakGpu, readGpuName } from "@zoomygames/weak-gpu";
 *
 * const light = isWeakGpu(readGpuName(), { memory: navigator.deviceMemory });
 * const renderer = new THREE.WebGLRenderer({ antialias: !light });
 * ```
 *
 * @module
 */

/**
 * Budget phone chips: PowerVR, Mali-400 series, Mali-T, Mali-G3x, Mali-G5x, Mali-G71, Mali-G72, and Adreno up to 619.
 * Taken from the games on https://zoomygames.com, where these chips spent seconds of the load compiling shaders.
 */
export const WEAK_GPU: RegExp =
  /PowerVR|Mali-(?:4\d\d|T\d|G3\d\b|G5\d\b|G7[12]\b)|Adreno[^0-9]*(?:[1-5]\d\d|6[01]\d)\b/i;

/** Options for {@link isWeakGpu}. */
export interface WeakGpuOptions {
  /** `navigator.deviceMemory` in GB. Only used when the browser hides the chip name. */
  memory?: number;
  /** At or below this many GB, an unknown chip counts as weak. Default 4. */
  memoryLimit?: number;
  /** Your own list instead of {@link WEAK_GPU}. */
  pattern?: RegExp;
}

/**
 * Read the name of the graphics chip with a throwaway WebGL context, which is given back straight away.
 * Returns an empty string when WebGL is missing, or when there is no page (server, worker).
 */
export function readGpuName(): string {
  try {
    // deno-lint-ignore no-explicit-any
    const doc = (globalThis as any).document;
    if (!doc) return "";
    const canvas = doc.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return "";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return name;
  } catch {
    return "";
  }
}

/**
 * True when the chip is on the weak list. With no name to go on, it falls back to memory: 4 GB or less counts as weak,
 * and unknown memory counts as fine.
 */
export function isWeakGpu(name: string, options: WeakGpuOptions = {}): boolean {
  const { memory, memoryLimit = 4, pattern = WEAK_GPU } = options;
  if (name) return name.search(pattern) !== -1;
  return memory !== undefined && memory <= memoryLimit;
}

/** A short chip name for analytics: "ANGLE (ARM, Mali-G52 MC2, OpenGL ES 3.2)" becomes "Mali-G52MC2". */
export function gpuTag(name: string): string {
  const m = /(PowerVR[^,)]*|Mali-[^,)]*|Adreno[^,)]*|Xclipse[^,)]*|Immortalis[^,)]*|Apple[^,)]*)/i
    .exec(name.replace(/\(TM\)/g, ""));
  return (m ? m[1] : name.replace(/^ANGLE \(/, "")).replace(/\s+/g, "").slice(0, 20);
}
