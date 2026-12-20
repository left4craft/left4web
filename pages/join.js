import { Command, Disclosure, PageHero, Panel, ServerAddress } from '@left4craft/ui';
import { join } from '@left4craft/ui/scenes/join';
import { JoinSteps } from '../components/join';
import { discord, serverAddress, wiki } from '../utils/links';

export default function JoinGuide() {
	return (
		<>
			<PageHero title="How to join Left4Craft" scene={join}>
				<ServerAddress address={serverAddress} />
			</PageHero>
			<div className="grid gap-8 md:grid-cols-2">
				<Panel id="connect" className="flex flex-col gap-6">
					<h2>Connect from Java Edition</h2>
					<JoinSteps />
					<p>
						It’s free to play with a Java Edition account. Please read the{' '}
						<a className="underline" href={`${wiki}/rules/`}>
							server rules
						</a>{' '}
						before joining.
					</p>
				</Panel>
				<section className="flex flex-col gap-4 md:py-6">
					<h2>Your first home in Survival</h2>
					<p>Find an unclaimed spot and place your first chest on the ground. The markers around it show the 9 × 9 area you’ve protected.</p>
					<Command value="/kit claim">Get a golden shovel to expand your claim.</Command>
					<p>
						The{' '}
						<a className="underline" href={`${wiki}/claims/`}>
							land claim guide
						</a>{' '}
						shows how to move the borders or let a friend build with you.
					</p>
				</section>
			</div>
			<section className="grid gap-4">
				<h2>Choose a game in the Hub</h2>
				<div className="grid gap-4 md:grid-cols-3">
					<Command value="/survival">
						<a className="underline" href="/survival">
							Survival and land claims
						</a>
					</Command>
					<Command value="/creative">
						<a className="underline" href="/creative">
							Creative plots
						</a>
					</Command>
					<Command value="/partygames">
						<a className="underline" href="/party-games">
							Party Games · 4 players to start
						</a>
					</Command>
				</div>
			</section>
			<section id="help">
				<h2>Help joining</h2>
				<Disclosure open summary="Can I play on Bedrock?">
					Yes, if you also have a Java Edition account. Add <code>mc.left4craft.org</code> and leave the port at its default. Follow the{' '}
					<a className="underline" href={`${wiki}/welcome/`}>
						Bedrock setup guide
					</a>{' '}
					to sign in.
				</Disclosure>
				<Disclosure summary="Do I need to pay?">
					Joining is free with a Java Edition account. Optional ranks include perks such as extra homes and Creative plots. See the{' '}
					<a className="underline" href="/shop">
						shop
					</a>{' '}
					for the full list.
				</Disclosure>
				<Disclosure summary="Why can’t Minecraft find the server?">
					Check that the address has no spaces or <code>https://</code> prefix. You can also check the{' '}
					<a className="underline" href="https://status.left4craft.org/">
						server status
					</a>
					.
				</Disclosure>
				<Disclosure summary="How do I switch games without a compass?">
					Type <code>/game</code> to open the menu, or use a command to switch games directly.
				</Disclosure>
				<p className="pt-5">
					Still stuck?{' '}
					<a className="underline" href={discord}>
						Ask on Discord
					</a>{' '}
					with your Minecraft edition, version and the error message.
				</p>
			</section>
		</>
	);
}
