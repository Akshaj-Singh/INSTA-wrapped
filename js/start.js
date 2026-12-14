// Browsers restrict ES module imports from local files. Use the bundled copy there.
if (location.protocol === 'file:') {
  const app = document.createElement('script');
  app.src = './js/local-app.js';
  document.head.append(app);
} else {
  import('./main.js').catch(() => {
    document.getElementById('startup').textContent =
      'The app could not load. Refresh the page or open the standalone HTML download.';
  });
}
