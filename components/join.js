import { Steps } from '@left4craft/ui';

export function JoinSteps() {
	return (
		<Steps
			items={[
				<>
					Open <strong>Minecraft Java Edition</strong> and choose <strong>Multiplayer → Add Server</strong>.
				</>,
				<>
					Name it <strong>Left4Craft</strong> and paste the address above into <strong>Server Address</strong>. Click <strong>Done</strong>, then
					double-click Left4Craft.
				</>,
				<>
					In the Hub, right-click your compass to pick a game or type <code>/survival</code> to start building.
				</>
			]}
		/>
	);
}
