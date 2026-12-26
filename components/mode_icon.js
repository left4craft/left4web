import { Hammer, Pickaxe, Trophy } from 'lucide-react';

const icons = { creative: Hammer, partygames: Trophy, survival: Pickaxe };

export function ModeIcon({ mode }) {
	const Icon = icons[mode];
	return <Icon className="mode-icon" size={24} aria-hidden="true" />;
}
