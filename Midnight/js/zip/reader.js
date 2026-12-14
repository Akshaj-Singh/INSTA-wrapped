import { ZipReader, BlobReader, TextWriter, configure } from '../../vendor/zip.js';
import { config } from '../config.js';
import { copy } from '../copy.js';
import { safe, describe, shape } from './detect.js';
configure({ useWebWorkers: false });
const fail = (code) => {
  throw new Error(code);
};

export async function inspect(files, progress = () => {}, consume = () => {}) {
  let total = 0,
    html = false,
    unsafe = 0,
    skipped = 0,
    ok = 0,
    chat = false,
    known = false,
    size = 0;
  const jobs = [],
    readers = [],
    ids = new Map(),
    schemas = new Map(),
    lines = [];
  function reserve(n) {
    size += n;
    if (size > config.maxReport) fail('limit');
  }
  try {
    for (const [part, file] of files.entries()) {
      if (!/\.zip$/i.test(file.name)) fail('format');
      const reader = new ZipReader(new BlobReader(file), { filenameValidation: 'tolerant' });
      readers.push(reader);
      for await (const entry of reader.getEntriesGenerator()) {
        if (++total > config.maxEntries) fail('limit');
        if (total % 500 === 0) progress(copy.listing(total));
        if (entry.directory) continue;
        const path = entry.filename;
        if (!safe(path)) {
          unsafe++;
          continue;
        }
        if (entry.encrypted) fail('locked');
        if (/\.html?$/i.test(path)) html = true;
        if (!/\.json$/i.test(path)) continue;
        reserve(path.length + 50);
        jobs.push({ entry, part: part + 1 });
      }
    }
    if (!jobs.length) fail(html ? 'html' : 'none');
    jobs.sort((a, b) => a.entry.filename.localeCompare(b.entry.filename));
    for (const [i, { entry, part }] of jobs.entries()) {
      if (i % 20 === 0 || i === jobs.length - 1) progress(copy.reading(i + 1, jobs.length));
      const meta = describe(entry.filename, ids);
      let result;
      if (entry.uncompressedSize > config.maxJSON) {
        result = copy.large;
        skipped++;
      } else {
        let schema;
        try {
          const raw = await entry.getData(new TextWriter(), {
            checkSignature: true,
            checkOverlappingEntry: true,
          });
          const json = JSON.parse(raw);
          schema = shape(json);
          consume(entry.filename, json, part);
        } catch {
          result = copy.invalid;
          skipped++;
        }
        if (schema) {
          ok++;
          known ||= meta.known;
          chat ||= meta.chat && schema.body.includes('$.messages : array');
          if (!schemas.has(schema.body)) {
            reserve(schema.body.length + 30);
            schemas.set(schema.body, schemas.size + 1);
          }
          result = copy.schema + ' ' + schemas.get(schema.body);
          if (schema.limited) {
            result += ' · ' + copy.limited;
            skipped++;
          }
        }
      }
      const line = copy.part + ' ' + part + ' / ' + meta.path + ' → ' + result;
      reserve(line.length);
      lines.push(line);
    }
    if (unsafe) lines.push(copy.unsafe + ' · ' + unsafe);
    for (const [body, id] of schemas) lines.push('\n' + copy.schema + ' ' + id + '\n' + body);
    return {
      count: jobs.length,
      parts: files.length,
      ok,
      chat,
      known,
      skipped: skipped + unsafe,
      report: lines.join('\n'),
    };
  } catch (e) {
    if (Object.hasOwn(copy.errors, e.message)) throw e;
    fail('damaged');
  } finally {
    for (const reader of readers) await reader.close();
  }
}
