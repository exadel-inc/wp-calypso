/**
 * @vitest-environment jsdom
 */
import { checkoutTheme } from '@automattic/composite-checkout';
import { ThemeProvider } from '@emotion/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { countryList } from '../../test/util';
import TaxFields from '../tax-fields';

describe( 'TaxFields', () => {
	it( 'clears the postal code when changing to a country without postal codes', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(
			<ThemeProvider theme={ checkoutTheme }>
				<TaxFields
					section="test"
					taxInfo={ {
						countryCode: { value: 'US', errors: [], isTouched: true },
						postalCode: { value: '10001', errors: [], isTouched: true },
					} }
					countriesList={ countryList }
					onChange={ onChange }
				/>
			</ThemeProvider>
		);

		await user.selectOptions( screen.getByRole( 'combobox', { name: 'Country' } ), 'CW' );

		expect( onChange ).toHaveBeenLastCalledWith(
			expect.objectContaining( {
				countryCode: { value: 'CW', errors: [], isTouched: true },
				postalCode: undefined,
			} )
		);
	} );

	it( 'keeps the postal code when changing to a country with postal codes', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		render(
			<ThemeProvider theme={ checkoutTheme }>
				<TaxFields
					section="test"
					taxInfo={ {
						countryCode: { value: 'CW', errors: [], isTouched: true },
						postalCode: { value: '10001', errors: [], isTouched: true },
					} }
					countriesList={ countryList }
					onChange={ onChange }
				/>
			</ThemeProvider>
		);

		await user.selectOptions( screen.getByRole( 'combobox', { name: 'Country' } ), 'US' );

		expect( onChange ).toHaveBeenLastCalledWith(
			expect.objectContaining( {
				countryCode: { value: 'US', errors: [], isTouched: true },
				postalCode: { value: '10001', errors: [], isTouched: true },
			} )
		);
	} );
} );
