/* Lyra: the small AI behind "cut out a person" (js/lyra-cut.js). Runs in a thread of its own so Steam stays smooth;
   where that is not possible, js/lyra-cut.js loads it into the page instead */
(() => {
  'use strict';
  let session = null;
  const api = {
    async load(model, wasm) {
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' })) };
      session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'] });
    },
    async run(input, size) {
      const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, size, size]) });
      return Float32Array.from(out[session.outputNames[0]].data);
    },
    async stop() { const s = session; session = null; await s?.release?.(); },
  };
  if (typeof document !== 'undefined') { window.__LYRA_CUT_AI__ = api; return; }
  self.onmessage = async ({ data }) => {
    try {
      if (data.model) {
        importScripts(data.runtime);
        await api.load(data.model, data.wasm);
        postMessage({ id: data.id });
        return;
      }
      const map = await api.run(data.input, data.size);
      postMessage({ id: data.id, map }, [map.buffer]);
    } catch (err) { postMessage({ id: data.id, error: String(err?.message || err) }); }
  };
})();
