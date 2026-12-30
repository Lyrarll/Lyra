/* Lyra: the small AI behind "cut out a person" (js/lyra-cut.js), in a thread of its own so Steam stays smooth */
'use strict';
let session = null;
onmessage = async ({ data }) => {
  try {
    if (data.model) {
      importScripts(data.runtime);
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': URL.createObjectURL(new Blob([data.wasm], { type: 'application/wasm' })) };
      session = await ort.InferenceSession.create(new Uint8Array(data.model), { executionProviders: ['wasm'] });
      postMessage({ id: data.id });
      return;
    }
    const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', data.input, [1, 3, data.size, data.size]) });
    const map = Float32Array.from(out[session.outputNames[0]].data);
    postMessage({ id: data.id, map }, [map.buffer]);
  } catch (err) { postMessage({ id: data.id, error: String(err?.message || err) }); }
};
