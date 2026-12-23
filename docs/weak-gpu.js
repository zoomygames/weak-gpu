// Plain JavaScript copy of ../mod.ts for this page. In a project, use the package: https://jsr.io/@zoomygames/weak-gpu
export const WEAK_GPU =
  /PowerVR|Mali-(?:4\d\d|T\d|G3\d\b|G5\d\b|G7[12]\b)|Adreno[^0-9]*(?:[1-5]\d\d|6[01]\d)\b/i;

export function readGpuName() {
  try {
    const canvas = document.createElement("canvas");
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

export function isWeakGpu(name, { memory, memoryLimit = 4, pattern = WEAK_GPU } = {}) {
  if (name) return name.search(pattern) !== -1;
  return memory !== undefined && memory <= memoryLimit;
}

export function gpuTag(name) {
  const m = /(PowerVR[^,)]*|Mali-[^,)]*|Adreno[^,)]*|Xclipse[^,)]*|Immortalis[^,)]*|Apple[^,)]*)/i
    .exec(name.replace(/\(TM\)/g, ""));
  return (m ? m[1] : name.replace(/^ANGLE \(/, "")).replace(/\s+/g, "").slice(0, 20);
}

/** True when the browser draws WebGL on the processor instead of a graphics chip. */
export function isSoftware(name) {
  return /SwiftShader|llvmpipe|softpipe|Basic Render/i.test(name);
}
