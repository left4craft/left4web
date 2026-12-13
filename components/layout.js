import { ButtonLink, SiteFooter, SiteHeader } from '@left4craft/ui';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { discord, wiki } from '../utils/links';

const ShopAccount = dynamic(() => import('./profile'));

const navigation = [
	{ href: '/#survival', label: 'Game modes' },
	{ href: '/vote', label: 'Vote' },
	{ href: '/shop', label: 'Shop' },
	{ href: `${wiki}/`, label: 'Wiki' },
	{ href: discord, label: 'Discord' }
];

const resources = [
	{ href: '/join', label: 'How to join' },
	{ href: '/#community', label: 'Community' },
	{ href: `${wiki}/rules/`, label: 'Rules' },
	{ href: '/punishments', label: 'Punishments' },
	{ href: 'https://status.left4craft.org/', label: 'Status' },
	{ href: 'https://github.com/Left4Craft/left4web/', label: 'GitHub' },
	{ href: '/tos', label: 'Terms of service' },
	{ href: '/privacy', label: 'Privacy' }
];

export default function Layout({ children }) {
	const { pathname } = useRouter();
	const shop = pathname.startsWith('/shop');
	const join = pathname === '/' ? '/#join' : pathname === '/join' ? '#connect' : '/join';
	return (
		<>
			<a className="skip-link" href="#main">
				Skip to content
			</a>
			<SiteHeader
				brand={
					<>
						<Image src="/images/logo.png" width={39} height={39} alt="" loading="eager" />
						Left4Craft
					</>
				}
				links={navigation}
				active={shop ? '/shop' : pathname.startsWith('/vote') ? '/vote' : pathname}
				actions={
					shop ? (
						<ShopAccount showLogin={pathname === '/shop' || pathname === '/shop/products'} />
					) : (
						<ButtonLink href={join} variant="primary" size="small">
							Play now
						</ButtonLink>
					)
				}
			/>
			<main id="main" className={pathname === '/' ? 'site-home' : 'site-content'}>
				{children}
			</main>
			<SiteFooter links={resources}>
				© {new Date().getFullYear()} Left4Craft · Website by <a href="https://github.com/CaptnSisko/">Sisko</a> and{' '}
				<a href="https://github.com/eartharoid/">Earth</a>
			</SiteFooter>
		</>
	);
}
