import { FaDiscord, FaGithub } from 'react-icons/fa';
import { discord, wiki } from './join';

export function Footer() {
	return (
		<footer className="relative bg-dark text-gray-300 text-center">
			<div className="h-1 bg-gradient-to-r from-primary to-secondary" />
			<div className="max-w-5xl mx-auto py-8 px-4 flex flex-col gap-6 md:flex-row items-center">
				<nav aria-label="Resources" className="flex-1 grid grid-cols-2 gap-x-6 gap-y-2 md:text-right">
					<a href="/vote">Vote</a>
					<a href="/shop">Store</a>
					<a href="/punishments">Bans</a>
					<a href="/tos">Terms of Service</a>
					<a href="https://status.left4craft.org/">Status</a>
					<a href="/privacy">Privacy</a>
				</nav>
				<div className="flex flex-1 justify-center gap-4 md:border-x border-light py-5 text-3xl">
					<a href="https://github.com/Left4Craft/left4web/" aria-label="GitHub">
						<FaGithub aria-hidden="true" />
					</a>
					<a href={discord} aria-label="Discord">
						<FaDiscord aria-hidden="true" />
					</a>
				</div>
				<div className="flex-1 space-y-1 md:text-left">
					<p>
						© {new Date().getFullYear()} Left4Craft ·{' '}
						<a className="underline" href={`${wiki}/rules/`}>
							Rules
						</a>
					</p>
					<p>
						Website by{' '}
						<a className="underline" href="https://github.com/CaptnSisko/">
							Sisko
						</a>{' '}
						and{' '}
						<a className="underline" href="https://github.com/eartharoid/">
							Earth
						</a>
					</p>
				</div>
			</div>
		</footer>
	);
}
