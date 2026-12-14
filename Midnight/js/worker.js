import { inspect } from './zip/reader.js';
import { copy } from './copy.js';
import { sample } from '../tools/sample.js';
import { collect } from './parse/collect.js';
import { compute } from './stats/index.js';
self.onmessage = async ({ data }) => {
  try {
    new DecompressionStream('deflate-raw');
    new Intl.Segmenter();
  } catch {
    return postMessage({ error: 'browser' });
  }
  try {
    const db = collect();
    let synthetic = false;
    const result = await inspect(
      data.demo ? await sample() : data.files,
      (progress) => postMessage({ progress }),
      (path, json, part) => {
        if (path.endsWith('/sample_marker.json') && json?.fictional === 'midnight-synthetic-v1')
          synthetic = true;
        db.add(path, json, part);
      },
    );
    postMessage({ progress: 'Finding patterns in your year…' });
    postMessage({ result, synthetic, ...compute(db.finish(), data.opt) });
  } catch (e) {
    postMessage({ error: Object.hasOwn(copy.errors, e.message) ? e.message : 'damaged' });
  }
};
