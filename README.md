# weak-gpu

Guess whether a phone's graphics chip is too weak for your full 3D scene, **before** you create the real WebGL renderer. No dependencies, one small file.

We made it for the browser games on [ZoomyGames](https://zoomygames.com). Our old test for weak phones was "four cores or fewer, or 3 GB of memory or less". Many budget phones have eight cores and 4 GB, so they got the full graphics on a chip that couldn't carry them, and people left while the game was loading. Asking for the chip's name was a better guess than counting cores.

You can see it at work in [Haystacker](https://zoomygames.com/games/haystacker), a game about finding a needle in a haystack: budget Android phones get simpler materials and no antialiasing.

## Use

```ts
import { gpuTag, isWeakGpu, readGpuName } from "@zoomygames/weak-gpu";

const name = readGpuName(); // "ANGLE (ARM, Mali-G52 MC2, OpenGL ES 3.2)"
const light = isWeakGpu(name, { memory: navigator.deviceMemory });

const renderer = new THREE.WebGLRenderer({ antialias: !light });

gpuTag(name); // "Mali-G52MC2", short enough for an analytics event
```

## What counts as weak

PowerVR, Mali-400 series, Mali-T, Mali-G3x, Mali-G5x, Mali-G71, Mali-G72, and Adreno up to 619. Pass your own `pattern` if your scene is lighter or heavier than ours.

If the browser hides the name, the answer comes from memory: 4 GB or less counts as weak (`memoryLimit` changes that). If memory is unknown too, the phone gets the benefit of the doubt.

## Good to know

- **It's a list of names, and lists age.** New budget chips have to be added. An issue with the chip name is welcome.
- **It's meant for Android phones.** iPhones all report "Apple GPU", so they are never on the list. Some browsers hide or shorten the name for privacy.
- **It reads the name, so use it with care.** The chip name can help identify a device. We use it to choose graphics settings and to see which phones load slowly.
- The throwaway WebGL context is released straight away, because browsers limit how many a page can have.
- If you need a benchmark score for thousands of desktop and mobile chips, a bigger library such as `detect-gpu` fits better.

## License

MIT. Made by [ZoomyGames](https://zoomygames.com) with help from AI coding tools.
