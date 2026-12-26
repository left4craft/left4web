import { supportEmail } from '../utils/links';

export function Legal() {
	return (
		<>
			<p>NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.</p>
			<p>
				© {new Date().getFullYear()} Left4Craft · Website by <a href="https://github.com/CaptnSisko/">Sisko</a> and{' '}
				<a href="https://github.com/eartharoid/">Earth</a> · <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
			</p>
		</>
	);
}
