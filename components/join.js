import { Steps } from '@left4craft/ui';

// Keep the recommended version in sync with the server's Modrinth listing.
export const recommendedVersion = '26.2';

export function PlayLabel({ mode }) {
	return (
		<>
			Play {mode || 'now'}
			<svg
				width="17"
				height="17"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<path d="M4 12h16m-7-7 7 7-7 7" />
			</svg>
		</>
	);
}

export function JoinSteps({ mode }) {
	return (
		<Steps
			items={[
				<>
					Open <strong>Minecraft Java Edition {recommendedVersion}</strong> and choose <strong>Multiplayer → Add Server</strong>.
				</>,
				<>
					Name it <strong>Left4Craft</strong> and paste the address above into <strong>Server Address</strong>. Click <strong>Done</strong>, then
					double-click Left4Craft.
				</>,
				mode ? (
					<>
						In the Hub, type <code>/{mode.wiki}</code>. {mode.tip}
					</>
				) : (
					<>
						In the Hub, right-click your compass to pick a game or type <code>/survival</code> to start building.
					</>
				)
			]}
		/>
	);
}
