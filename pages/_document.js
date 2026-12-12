import { Head, Html, Main, NextScript } from 'next/document';

export default function Document() {
	return (
		<Html lang="en">
			<Head>
				<noscript>
					<style>{'.requires-js { display: none !important }'}</style>
				</noscript>
				<script src="https://analytics.ahrefs.com/analytics.js" data-key="nhOc9TBo6ykbaDieJxn7fA" async />
			</Head>
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
