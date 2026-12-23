import localFont from 'next/font/local';
import Head from 'next/head';
import Script from 'next/script';
import { useEffect } from 'react';
import Layout from '../components/layout';
import { Seo } from '../components/seo';
import '../styles/site.css';

const display = localFont({
	adjustFontFallback: false,
	fallback: ['Jersey Fallback', 'sans-serif'],
	src: '../node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2',
	weight: '400'
});
const body = localFont({
	adjustFontFallback: false,
	fallback: ['Jakarta Fallback', 'system-ui', 'sans-serif'],
	src: '../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2',
	weight: '200 800'
});

export default function App({ Component, pageProps }) {
	useEffect(() => {
		window.siteReady?.();
		// A linked image can still start a drag on its parent anchor.
		function preventImageDrag(event) {
			if (event.target.matches('img, a:has(img)')) event.preventDefault();
		}
		document.addEventListener('dragstart', preventImageDrag);
		return () => document.removeEventListener('dragstart', preventImageDrag);
	}, []);
	return (
		<>
			<Head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<meta name="theme-color" content="#102625" />
				<link rel="icon" href="/favicon.ico" />
			</Head>
			<style jsx global>{`
        html.l4c-theme {
          --l4c-display: ${display.style.fontFamily};
          --l4c-body: ${body.style.fontFamily};
        }
      `}</style>
			<Seo />
			{process.env.NODE_ENV === 'production' && (
				<Script src="https://analytics.ahrefs.com/analytics.js" data-key="3tvdf+DJUEP5ZTVQbe6fvA" strategy="lazyOnload" />
			)}
			<Layout>
				<Component {...pageProps} />
			</Layout>
		</>
	);
}
