/**
 * @vitest-environment jsdom
 */

import { getEmptyResponseCart, useShoppingCart } from '@automattic/shopping-cart';
import { render, screen } from '@testing-library/react';
import { type Mock, vi } from 'vitest';
import CartMessages from '../cart-messages';
import type { CheckoutNotice } from '../../hooks/use-checkout-host';

vi.mock( '@automattic/shopping-cart', async () => ( {
	...( await vi.importActual< typeof import( '@automattic/shopping-cart' ) >(
		'@automattic/shopping-cart'
	) ),
	useShoppingCart: vi.fn(),
} ) );

describe( 'CartMessages', () => {
	it( 'links the invalid-product-multisite error to the Scan multisite FAQ', () => {
		const cart = getEmptyResponseCart();
		cart.messages = {
			errors: [
				{
					code: 'invalid-product-multisite',
					message: 'Jetpack Scan is not supported on multisite installations.',
				},
			],
		};
		( useShoppingCart as Mock ).mockReturnValue( { responseCart: cart, isLoading: false } );
		const showNotice = vi.fn();

		render(
			<CartMessages
				cartKey={ 123 }
				siteSlug="example.com"
				notices={ { showNotice, removeNotice: vi.fn() } }
			/>
		);

		const notice: CheckoutNotice = showNotice.mock.calls[ 0 ][ 0 ];
		render( <>{ notice.content }</> );

		expect( screen.getByRole( 'link', { name: 'More info' } ) ).toHaveAttribute(
			'href',
			'https://jetpack.com/support/scan/#does-jetpack-scan-support-multisite'
		);
	} );
} );
