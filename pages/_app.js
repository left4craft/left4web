import Layout from '../components/layout';
import 'tailwindcss/tailwind.css';
import '../public/extra.css';
import '../public/craft.css';
import Head from 'next/head';
import { Seo } from '../components/seo';

export default function App({ Component, pageProps }) {
	return (
		<Layout>
			<Head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<meta name="theme-color" content="#66AA44" />
				<link rel="icon" href="/favicon.ico" />
			</Head>
			<Seo />
			<Component {...pageProps} />
		</Layout>
	);
}
