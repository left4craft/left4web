import Image from 'next/image';

export function PlayerSkin({ uuid }) {
	if (uuid) return <Image src={`https://mc-heads.net/body/${uuid}/right/`} alt="" width={50} height={120} draggable={false} unoptimized />;
	return (
		<svg viewBox="0 0 50 120" width={50} height={120} aria-hidden="true">
			<path d="M25 2 45 11 25 20 5 11Z" />
			<path opacity=".7" d="M5 11 25 20V44L5 35ZM0 37 25 48V116L10 109V81L0 76Z" />
			<path opacity=".4" d="M45 11V35L25 44V20ZM50 37V76L40 81V109L25 116V48Z" />
		</svg>
	);
}
