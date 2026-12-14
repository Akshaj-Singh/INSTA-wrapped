import { setupAnalytics } from './analytics.js';
import { cancelBatch } from './batch.js';
import { review } from './review.js';
import { closeStory } from './story/player.js';
import { clearDownloads } from './share.js';
import { config } from './config.js';
import { copy } from './copy.js';
const $ = (s) => document.querySelector(s);
let worker, workerURL;
document.title = $('#name').textContent = config.name;
document.querySelectorAll('[data-copy]').forEach((el) => (el.textContent = copy[el.dataset.copy]));
for (const step of copy.steps) {
  const item = document.createElement('li');
  item.textContent = step;
  $('ol').append(item);
}
$('#guide').onclick = () => $('dialog').showModal();
$('#close').onclick = () => $('dialog').close();
function show(id) {
  for (const el of document.querySelectorAll('main section')) el.hidden = el.id !== id;
  $(id === 'home' ? '#choose' : id === 'work' ? '#status' : '#heading').focus();
}
function stop() {
  worker?.terminate();
  worker = null;
  if (workerURL) URL.revokeObjectURL(workerURL);
  workerURL = null;
  $('#picker').value = '';
}
function reset() {
  cancelBatch();
  closeStory();
  clearDownloads();
  $('#review').replaceChildren();
  stop();
  for (const id of ['status', 'report', 'source', 'summary', 'notes', 'heading'])
    $('#' + id).textContent = '';
  $('details').open = false;
  $('#copy').textContent = copy.copy;
  show('home');
}
$('#cancel').onclick = $('#clear').onclick = reset;
function finish(data, demo, files, opt) {
  const { error, result } = data;
  stop();
  demo = demo || data.synthetic;
  $('#source').textContent = demo ? copy.sample : copy.real;
  $('#heading').textContent = error ? copy.error : copy.done;
  $('details').hidden = !!error;
  if (error) $('#summary').textContent = copy.errors[error];
  else {
    const { parts, count, ok, report, skipped, known, chat } = result;
    $('#summary').textContent = copy.summary(parts, count, ok);
    $('#notes').textContent = [
      demo && skipped === 1
        ? 'The sample includes one deliberately broken file to test recovery.'
        : skipped
          ? copy.skipped(skipped)
          : '',
      !ok ? copy.empty : !known ? copy.unknown : !chat ? copy.missing : '',
    ]
      .join(' ')
      .trim();
    $('#report').textContent = report;
    review(data, demo, opt, (next) => start(files, demo, next), reset);
  }
  show('results');
}
function start(files, demo = false, opt = {}) {
  reset();
  if (!demo && !files.length) return;
  $('#status').textContent = copy.opening;
  show('work');
  try {
    const task = (worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }));
    task.onerror = () => {
      if (worker === task) finish({ error: 'browser' }, demo);
    };
    task.onmessage = ({ data }) => {
      if (task !== worker) return;
      if (data.progress) $('#status').textContent = data.progress;
      else finish(data, demo, files, opt);
    };
    task.postMessage({ files, demo, opt });
    $('#picker').value = '';
  } catch {
    finish({ error: 'browser' }, demo);
  }
}
$('#demo').onclick = () => start([], true);
$('#choose').onclick = () => $('#picker').click();
$('#picker').onchange = (e) => start([...e.target.files]);
const allowDrop = () => !$('#home').hidden && !$('dialog').open;
window.ondragover = (e) => {
  e.preventDefault();
  if (allowDrop() && e.dataTransfer.types.includes('Files')) $('#overlay').hidden = false;
};
window.ondragleave = (e) => {
  if (!e.relatedTarget) $('#overlay').hidden = true;
};
window.ondrop = (e) => {
  e.preventDefault();
  $('#overlay').hidden = true;
  if (allowDrop()) start([...e.dataTransfer.files]);
};
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#report').textContent);
    $('#copy').textContent = copy.copied;
  } catch {
    window.getSelection().selectAllChildren($('#report'));
    $('#copy').textContent = copy.manual;
  }
};
window.addEventListener('pagehide', reset);

for (const id of ['choose', 'guide', 'demo']) document.getElementById(id).disabled = false;
$('#startup').hidden = true;

setupAnalytics();
