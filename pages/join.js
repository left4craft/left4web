import { Footer } from '../components/footer';
import { Hero } from '../components/hero';
import { discord, JoinSteps, ServerAddress, wiki } from '../components/join';
import { Navbar } from '../components/navbar';

export default function JoinGuide() {
	return (
		<>
			<Navbar />
			<main>
				<Hero title="How to Join Left4Craft" />
				<div className="max-w-3xl mx-auto px-6 py-10 text-white leading-relaxed space-y-10">
					<section>
						<h2 className="text-2xl font-bold mb-3">Minecraft server IP</h2>
						<div className="inline-block bg-primary px-3 py-1 rounded-lg">
							<ServerAddress />
						</div>
						<p className="mt-4">
							Left4Craft is free to join with a Minecraft Java Edition account. Read the{' '}
							<a className="underline" href={`${wiki}/rules/`}>
								server rules
							</a>{' '}
							before you play.
						</p>
					</section>
					<section className="[&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mt-3">
						<h2 className="text-2xl font-bold">Connect from Java Edition</h2>
						<JoinSteps />
					</section>
					<section>
						<h2 className="text-2xl font-bold mb-3">Your first home in Survival</h2>
						<p>
							Find an unclaimed spot and place your first chest on the ground. Look for the temporary markers around your 9×9 claim. Use{' '}
							<code>/kit claim</code> to get a golden shovel when you need more room. The{' '}
							<a className="underline" href={`${wiki}/claims/`}>
								land claim guide
							</a>{' '}
							explains how to expand your plot or let a friend build with you.
						</p>
					</section>
					<section className="space-y-4">
						<h2 className="text-2xl font-bold">Having trouble joining?</h2>
						<p>
							<strong>Can’t find the server?</strong> Check that the address contains only the server IP above. Leave out spaces and the{' '}
							<code>https://</code> prefix.
						</p>
						<p>
							<strong>Playing on Bedrock?</strong> You’ll also need a Java Edition account. See the{' '}
							<a className="underline" href={`${wiki}/welcome/`}>
								Wiki’s Bedrock instructions
							</a>{' '}
							for setup.
						</p>
						<p>
							<strong>Lost your compass?</strong> Type <code>/game</code> to open the server menu. You can also use <code>/survival</code>,{' '}
							<code>/creative</code> or <code>/partygames</code> directly.
						</p>
						<p>
							If you still can’t connect,{' '}
							<a className="underline" href={discord}>
								ask on Discord
							</a>
							. Include your Minecraft edition, version and the error message you see.
						</p>
					</section>
				</div>
			</main>
			<Footer />
		</>
	);
}
