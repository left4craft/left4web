import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import { PlayLink, wiki } from './join';

function Brand() {
	return (
		<Link href="/" className="craft-brand" aria-label="Left4Craft home">
			<Image height={32} width={32} src="/images/logo.png" alt="" loading="eager" />
		</Link>
	);
}

function Links() {
	return (
		<>
			<a href="/#survival">Survival</a>
			<a href="/#community">Community</a>
			<a href={`${wiki}/`}>Wiki</a>
			<Link href="/shop" prefetch={false}>
				Shop
			</Link>
		</>
	);
}

export function Navbar() {
	const menu = useRef(null);
	function closeMenu() {
		menu.current.open = false;
	}

	return (
		<header className="craft-header">
			<nav className="craft-wrap" aria-label="Main">
				<Brand />
				<div className="craft-links">
					<Links />
				</div>
				<PlayLink />
				<details
					ref={menu}
					className="craft-menu"
					onBlur={(event) => {
						if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
					}}
					onKeyDown={(event) => {
						if (event.key === 'Escape') {
							closeMenu();
							menu.current.querySelector('summary').focus();
						}
					}}
					onClick={(event) => {
						if (event.target.closest('a')) closeMenu();
					}}
				>
					<summary aria-label="Navigation menu">
						<FiMenu aria-hidden="true" />
						<FiX aria-hidden="true" />
					</summary>
					<div className="craft-links">
						<Links />
					</div>
				</details>
			</nav>
		</header>
	);
}
