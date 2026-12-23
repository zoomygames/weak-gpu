import { gpuTag, isWeakGpu, readGpuName } from "./mod.ts";

function eq(actual: unknown, expected: unknown, what: string): void {
  if (actual !== expected) throw new Error(`${what}: got ${actual}, expected ${expected}`);
}

const weak = [
  "ANGLE (ARM, Mali-G52 MC2, OpenGL ES 3.2)",
  "Mali-T830",
  "Mali-G31",
  "Mali-G57 MC2",
  "Mali-G72",
  "PowerVR Rogue GE8320",
  "Adreno (TM) 506",
  "ANGLE (Qualcomm, Adreno (TM) 619, OpenGL ES 3.2)",
];
const strong = [
  "Adreno (TM) 620",
  "Adreno (TM) 660",
  "Adreno (TM) 740",
  "Mali-G76",
  "Mali-G78 MP14",
  "Mali-G710",
  "Mali-G715",
  "Apple GPU",
  "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)",
];
const tests: Record<string, () => void> = {
  "budget chips are weak": () => weak.forEach((n) => eq(isWeakGpu(n), true, n)),
  "stronger chips are not": () => strong.forEach((n) => eq(isWeakGpu(n, { memory: 2 }), false, n)),
  "a hidden name falls back to memory": () => {
    eq(isWeakGpu("", { memory: 4 }), true, "4 GB");
    eq(isWeakGpu("", { memory: 8 }), false, "8 GB");
    eq(isWeakGpu("", { memory: 8, memoryLimit: 8 }), true, "own limit");
    eq(isWeakGpu(""), false, "unknown");
  },
  "your own pattern, even a global one, gives the same answer twice": () => {
    const pattern = /RTX/g;
    eq(isWeakGpu("RTX 3060", { pattern }), true, "first");
    eq(isWeakGpu("RTX 3060", { pattern }), true, "second");
  },
  "short names for analytics": () => {
    eq(gpuTag("ANGLE (ARM, Mali-G52 MC2, OpenGL ES 3.2)"), "Mali-G52MC2", "Mali");
    eq(gpuTag("ANGLE (Qualcomm, Adreno (TM) 619, OpenGL ES 3.2)"), "Adreno619", "Adreno");
  },
  "no page, no name": () => eq(readGpuName(), "", "server"),
};

// deno-lint-ignore no-explicit-any
const deno = (globalThis as any).Deno;
for (const [name, fn] of Object.entries(tests)) {
  if (deno?.test) deno.test(name, fn);
  else {
    fn();
    console.log(`ok - ${name}`);
  }
}
