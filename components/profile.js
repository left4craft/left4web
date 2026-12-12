import Image from 'next/image';
import Link from 'next/link';
import PropTypes from 'prop-types';

export function Profile({ loading, session, signIn, signOut }) {
	return (
		<div className="border-b border-white/10 text-white text-sm font-semibold">
			<div className="craft-wrap flex min-h-14 gap-x-5 gap-y-3 py-2 items-center justify-end flex-wrap">
				{loading ? (
					<span className="sr-only">Checking account…</span>
				) : session ? (
					<>
						<span className="mr-auto flex items-center gap-3 break-all">
							{session.user.image && <Image height={32} width={32} className="rounded-full" alt="" src={session.user.image} />}
							{session.user.email}
						</span>
						<a href="/api/subscribe/manage" className="hover:underline">
							Manage subscriptions
						</a>
						<Link href="/shop/history" className="hover:underline">
							Purchase history
						</Link>
						<button type="button" className="hover:underline py-2" onClick={signOut}>
							Log out
						</button>
					</>
				) : (
					<button type="button" className="hover:underline py-2 text-white bg-primary hover:bg-secondary rounded-lg px-5" onClick={signIn}>
						Log In
					</button>
				)}
			</div>
		</div>
	);
}

Profile.propTypes = {
	loading: PropTypes.bool,
	session: PropTypes.object,
	signIn: PropTypes.func,
	signOut: PropTypes.func
};
