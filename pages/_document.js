import { Head, Html, Main, NextScript } from 'next/document';

// Restore the static navigation if the application scripts never load.
const bootstrap = `(() => {
  const root = document.documentElement;
  root.classList.remove('static-site');
  function finish() {
    clearTimeout(timer);
    removeEventListener('error', fail, true);
  }
  function fail(event) {
    if (event && (event.target.tagName !== 'SCRIPT' || !event.target.src.startsWith(location.origin + '/_next/'))) return;
    finish();
    root.classList.add('static-site');
    delete root.dataset.tour;
    delete root.dataset.canTour;
  }
  const timer = setTimeout(fail, 30000);
  addEventListener('error', fail, true);
  window.siteReady = () => {
    finish();
    root.classList.remove('static-site');
    delete window.siteReady;
  };
})();`;

export default function Document() {
	return (
		<Html lang="en" className="l4c-theme static-site">
			<Head>
				<script>{bootstrap}</script>
			</Head>
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
