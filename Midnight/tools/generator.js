import { sample } from './sample.js';
const btn = document.querySelector('button'),
  links = document.querySelector('#links');
btn.onclick = async () => {
  btn.disabled = true;
  for (const a of links.children) URL.revokeObjectURL(a.href);
  links.textContent = 'Generating…';
  const files = await sample(document.querySelector('input').checked);
  links.textContent = '';
  for (const file of files) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.textContent = a.download = file.name;
    links.append(a, ' ');
  }
  btn.disabled = false;
};
