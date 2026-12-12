import Link from 'next/link';
import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { FaDiscord } from 'react-icons/fa';
import { FiCheck, FiCopy } from 'react-icons/fi';

export const discord = 'https://l4c.link/discord';
export const wiki = 'https://wiki.left4craft.org';
const address = 'mc.left4craft.org';

export function PlayLink() {
	return (
		<a className="craft-button bg-primary hover:bg-secondary" href="/#join">
			Play Now
		</a>
	);
}

export function DiscordLink({ children = 'Discord' }) {
	return (
		<a className="craft-button bg-dark hover:bg-light" href={discord}>
			<FaDiscord aria-hidden="true" />
			{children}
		</a>
	);
}

DiscordLink.propTypes = { children: PropTypes.node };

export function ServerAddress() {
	const [status, setStatus] = useState('idle');
	const ip = useRef(null);
	const timer = useRef(null);
	useEffect(() => () => clearTimeout(timer.current), []);

	async function copy() {
		clearTimeout(timer.current);
		try {
			await navigator.clipboard.writeText(address);
			setStatus('copied');
			timer.current = setTimeout(() => setStatus('idle'), 2500);
		} catch {
			setStatus('manual');
			if (ip.current) window.getSelection()?.selectAllChildren(ip.current);
		}
	}

	return (
		<div className="server-address">
			<div>
				<code ref={ip}>{address}</code>
				<button className="requires-js" type="button" onClick={copy}>
					{status === 'copied' ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
					<span aria-live="polite">{status === 'copied' ? 'Copied!' : 'Copy IP'}</span>
				</button>
			</div>
			<span role="status">{status === 'manual' && 'Copy the selected address, or press and hold it to copy.'}</span>
		</div>
	);
}

export function JoinSteps() {
	return (
		<ol>
			<li>
				<div>
					Open <strong>Minecraft Java Edition</strong> and choose <strong>Multiplayer → Add Server</strong>.
				</div>
			</li>
			<li>
				<div>
					Enter <strong>Left4Craft</strong> as the name and <code>{address}</code> as the address. Click <strong>Done</strong>, then join the server.
				</div>
			</li>
			<li>
				<div>
					In the Hub, right-click your compass and choose <strong>Survival</strong>, or type <code>/survival</code>.
				</div>
			</li>
		</ol>
	);
}

export function Join() {
	return (
		<section id="join" className="join-section" aria-labelledby="join-heading" tabIndex={-1}>
			<div className="craft-wrap join-content">
				<div>
					<h2 id="join-heading">Ready to join Left4Craft?</h2>
					<ServerAddress />
					<DiscordLink />
					<p className="join-help">
						Read the{' '}
						<Link href="/join" prefetch={false}>
							joining guide
						</Link>{' '}
						or <a href={discord}>ask on Discord</a>.
					</p>
				</div>
				<JoinSteps />
			</div>
		</section>
	);
}
