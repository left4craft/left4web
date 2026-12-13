import { AccountBar, Button, Modal } from '@left4craft/ui';
import { useState } from 'react';
import { signIn, signOut, useSession } from '../utils/auth-client';

const accountLinks = [
	{ href: '/shop/history', label: 'Purchase history' },
	{ href: '/api/subscribe/manage', label: 'Manage subscriptions' }
];

export default function ShopAccount({ showLogin }) {
	const { data } = useSession();
	const [open, setOpen] = useState(false);
	if (!data?.user)
		return showLogin ? (
			<Button size="small" onClick={signIn}>
				Log in
			</Button>
		) : null;
	return (
		<>
			<Button size="small" aria-haspopup="dialog" onClick={() => setOpen(true)}>
				Account
			</Button>
			<Modal open={open} onClose={() => setOpen(false)} title="Shop account">
				<AccountBar links={accountLinks} onLogin={signIn} onLogout={signOut} user={{ name: data.user.email, src: data.user.image }} />
			</Modal>
		</>
	);
}
