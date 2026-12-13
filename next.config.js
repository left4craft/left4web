/** @type {import('next').NextConfig} */
const nextConfig = {
	images: { unoptimized: true },
	// Next tracing can miss the workerd-specific entry points used by OpenNext.
	outputFileTracingIncludes: {
		'**': [
			'node_modules/@better-auth/core/**',
			'node_modules/better-auth/**',
			'node_modules/pg/**',
			'node_modules/pg-cloudflare/**',
			'node_modules/stripe/**'
		]
	},
	async redirects() {
		return [{ destination: '/?view=classic', permanent: false, source: '/classic' }];
	}
};

module.exports = nextConfig;

if (process.env.NODE_ENV === 'development') {
	// Next forwards Node CLI flags to its workers via NODE_OPTIONS, which rejects --env-file-if-exists.
	if (require('node:fs').existsSync('.dev.vars')) process.loadEnvFile('.dev.vars');

	if (process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE) {
		const { initOpenNextCloudflareForDev } = require('@opennextjs/cloudflare');
		initOpenNextCloudflareForDev();
	}
}
