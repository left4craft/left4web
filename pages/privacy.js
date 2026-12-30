import { Article } from '@left4craft/ui';
import { PhotoHero } from '../components/photo_hero';

export default function Privacy() {
	return (
		<>
			<PhotoHero title="Privacy Policy for Left4Craft" photo="privacy" />
			<div className="mx-auto w-full max-w-[72ch] text-base">
				<Article updated="Last updated: December 29, 2026">
					<p>
						At Left4Craft, accessible from https://www.left4craft.com, one of our main priorities is the privacy of our visitors. This Privacy Policy
						document contains types of information that is collected and recorded by Left4Craft and how we use it. Left4Craft is not affiliated with
						Mojang AB.
					</p>
					<p>If you have additional questions or require more information about our Privacy Policy, do not hesitate to contact us.</p>
					<p>
						This Privacy Policy applies only to our online activities and is valid for visitors to our website with regards to the information that
						they shared and/or collect in Left4Craft. This policy is not applicable to any information collected offline or via channels other than
						this website. Our Privacy Policy was created with the help of the{' '}
						<a href="https://www.privacypolicyonline.com/privacy-policy-generator/">Free Privacy Policy Generator</a>.
					</p>

					<h2>Consent</h2>

					<p>By using our website, you hereby consent to our Privacy Policy and agree to its terms.</p>

					<h2>Information We Collect</h2>

					<p>
						The personal information that you are asked to provide, and the reasons why you are asked to provide it, will be made clear to you at the
						point we ask you to provide your personal information.
					</p>
					<p>
						If you contact us directly, we may receive additional information about you such as your name, email address, phone number, the contents
						of the message and/or attachments you may send us, and any other information you may choose to provide.
					</p>
					<p>This website has no accounts.</p>

					<h2>Purchases</h2>
					<ul>
						<li>We send the Minecraft username you enter to PlayerDB to find the account. Your browser loads the skin from mc-heads.net.</li>
						<li>Stripe takes the payment and collects your email address and payment details. We never see your full card number.</li>
						<li>
							We store the Minecraft username and UUID that Patron was bought for, when it ends, whether it renews and whether it was a gift. The game
							server uses this to give the rank.
						</li>
						<li>
							When you ask for your purchase history, we look up your email address at Stripe and send the link through Cloudflare. Opening it sets a
							cookie that lasts one hour.
						</li>
					</ul>

					<h2>Voting</h2>
					<ul>
						<li>
							Voting sites send the game server the Minecraft username you enter there. We store your Minecraft username and UUID, the site and time
							of each vote, and your streak. Your username and streak can appear on the vote page, in the game and on Discord.
						</li>
						<li>
							The vote page keeps the username you enter in your browser. If that player has no votes, we send the username to PlayerDB to find the
							account. Your browser loads the skin from mc-heads.net.
						</li>
						<li>
							When you join the game server, it stores a salted hash of your IP address with your Minecraft UUID for 90 days. It uses this to show
							your streak in the server list.
						</li>
						<li>If you use voting streak reminders, we store your Discord ID and whether they are on.</li>
					</ul>

					<h2>How We Use Your Information</h2>

					<p>We use the information we collect in various ways, including to:</p>
					<ul>
						<li>Provide, operate, and maintain our website</li>
						<li>Improve, personalize, and expand our website</li>
						<li>Understand and analyze how you use our website</li>
						<li>Develop new products, services, features, and functionality</li>
						<li>
							Communicate with you, either directly or through one of our partners, including for customer service, to provide you with updates and
							other information relating to the website, and for marketing and promotional purposes
						</li>
						<li>Send you emails</li>
						<li>Find and prevent fraud</li>
					</ul>

					<h2>Log Files</h2>

					<p>
						Left4Craft follows a standard procedure of using log files. These files log visitors when they visit websites. All hosting companies do
						this and a part of hosting services&apos; analytics. The information collected by log files include internet protocol (IP) addresses,
						browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and possibly the number of clicks. These are not
						linked to any information that is personally identifiable. The purpose of the information is for analyzing trends, administering the site,
						tracking users&apos; movement on the website, and gathering demographic information.
					</p>
					<p>Cloudflare hosts this website. Ahrefs Web Analytics counts visits.</p>

					<h2>Cookies and Web Beacons</h2>

					<p>
						Like any other website, Left4Craft uses &apos;cookies&apos;. These cookies are used to store information including visitors&apos;
						preferences, and the pages on the website that the visitor accessed or visited. The information is used to optimize the users&apos;
						experience by customizing our web page content based on visitors&apos; browser type and/or other information.
					</p>
					<p>
						For more general information on cookies, please read{' '}
						<a href="https://www.generateprivacypolicy.com/#cookies">the Cookies article on Generate Privacy Policy website</a>.
					</p>

					<h2>Third Party Privacy Policies</h2>

					<p>
						Left4Craft&apos;s Privacy Policy does not apply to other websites. Thus, we are advising you to consult the respective Privacy Policies of
						these third-party ad servers for more detailed information. It may include their practices and instructions about how to opt-out of
						certain options.{' '}
					</p>
					<p>
						You can choose to disable cookies through your individual browser options. To know more detailed information about cookie management with
						specific web browsers, it can be found at the browsers&apos; respective websites.
					</p>

					<h2>CCPA Privacy Rights (Do Not Sell My Personal Information)</h2>

					<p>Under the CCPA, among other rights, California consumers have the right to:</p>
					<ul>
						<li>
							Request that a business that collects a consumer&apos;s personal data disclose the categories and specific pieces of personal data that
							a business has collected about consumers.
						</li>
						<li>Request that a business delete any personal data about the consumer that a business has collected.</li>
						<li>Request that a business that sells a consumer&apos;s personal data, not sell the consumer&apos;s personal data.</li>
					</ul>
					<p>If you make a request, we have one month to respond to you. If you would like to exercise any of these rights, please contact us.</p>

					<h2>GDPR Data Protection Rights</h2>

					<p>We would like to make sure you are fully aware of all of your data protection rights. Every user is entitled to the following:</p>
					<ul>
						<li>The right to access - You have the right to request copies of your personal data. We may charge you a small fee for this service.</li>
						<li>
							The right to rectification - You have the right to request that we correct any information you believe is inaccurate. You also have the
							right to request that we complete the information you believe is incomplete.
						</li>
						<li>The right to erasure - You have the right to request that we erase your personal data, under certain conditions.</li>
						<li>
							The right to restrict processing - You have the right to request that we restrict the processing of your personal data, under certain
							conditions.
						</li>
						<li>
							The right to object to processing - You have the right to object to our processing of your personal data, under certain conditions.
						</li>
						<li>
							The right to data portability - You have the right to request that we transfer the data that we have collected to another organization,
							or directly to you, under certain conditions.
						</li>
					</ul>
					<p>If you make a request, we have one month to respond to you. If you would like to exercise any of these rights, please contact us.</p>

					<h2>Children&apos;s Information</h2>

					<p>
						Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe,
						participate in, and/or monitor and guide their online activity.
					</p>
					<p>
						Left4Craft does not knowingly collect any Personal Identifiable Information from children under the age of 13. If you think that your
						child provided this kind of information on our website, we strongly encourage you to contact us immediately and we will do our best
						efforts to promptly remove such information from our records.
					</p>
				</Article>
			</div>
		</>
	);
}
