import { Button, Modal, ProductCard } from '@left4craft/ui';
import Image from 'next/image';
import { useState } from 'react';
import { toReadablePrice } from '../utils/readable_price';
import { rankArt } from './rank_art';

export default function ShopProduct({ product, item, ready, add }) {
	const [open, setOpen] = useState(false);
	const atLimit = item && item.quantity >= item.max;
	const price = toReadablePrice(product.price);
	const image = rankArt[product.name] ?? product.image;
	const description = product.description;
	const addButton = (
		<Button
			disabled={!ready || atLimit}
			onClick={() => {
				add(product);
				setOpen(false);
			}}
		>
			{atLimit ? 'In cart' : 'Add to cart'}
			{item && ` (${item.quantity})`}
			<span className="sr-only"> {product.name}</span>
		</Button>
	);

	return (
		<>
			<ProductCard art={<Image draggable={false} src={image} width={80} height={80} alt="" />} name={product.name} price={price}>
				{description && <p className="static-only whitespace-pre-line">{description}</p>}
				<div className="catalog-actions requires-js">
					{addButton}
					{description && (
						<button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
							Details<span className="sr-only"> for {product.name}</span>
						</button>
					)}
				</div>
			</ProductCard>
			<Modal open={open} onClose={() => setOpen(false)} title={product.name}>
				{open && (
					<div className="catalog-details">
						<Image draggable={false} src={image} alt="" width={144} height={144} />
						{description && <p>{description}</p>}
						<strong>{price}</strong>
						{addButton}
					</div>
				)}
			</Modal>
		</>
	);
}
