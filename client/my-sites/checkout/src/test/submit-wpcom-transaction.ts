/**
 * @vitest-environment jsdom
 */
import { claimPreviewSite, createTransaction } from '@automattic/api-core';
import { vi } from 'vitest';
import { recordTracksEvent } from 'calypso/lib/analytics/tracks';
import submitWpcomTransaction from '../lib/submit-wpcom-transaction';
import { createAccount } from '../payment-method-helpers';
import type { PaymentProcessorOptions } from '../types/payment-processors';
import type { WPCOMTransactionEndpointRequestPayload } from '@automattic/wpcom-checkout';

vi.mock( '@automattic/api-core', () => ( {
	claimPreviewSite: vi.fn(),
	createTransaction: vi.fn(),
} ) );
vi.mock( '../payment-method-helpers', () => ( { createAccount: vi.fn() } ) );
vi.mock( 'calypso/lib/analytics/tracks', () => ( { recordTracksEvent: vi.fn() } ) );

const options = {
	claimPreviewId: 123,
	siteId: 123,
	createUserAndSiteBeforeTransaction: true,
} as PaymentProcessorOptions;

const getPayload = () =>
	( { cart: { products: [] } } ) as unknown as WPCOMTransactionEndpointRequestPayload;

describe( 'submitWpcomTransaction with a preview site to claim', () => {
	beforeEach( () => {
		vi.resetAllMocks();
		vi.mocked( createAccount ).mockResolvedValue( { success: true } as never );
	} );

	it( 'claims the preview with the new account, then buys for it without making another site', async () => {
		vi.mocked( claimPreviewSite ).mockResolvedValue( { blog_id: 123 } );

		await submitWpcomTransaction( getPayload(), options );

		expect( createAccount ).toHaveBeenCalledWith( expect.objectContaining( { siteId: 123 } ) );
		expect( vi.mocked( createAccount ).mock.invocationCallOrder[ 0 ] ).toBeLessThan(
			vi.mocked( claimPreviewSite ).mock.invocationCallOrder[ 0 ]
		);
		expect( createTransaction ).toHaveBeenCalledWith( {
			cart: expect.objectContaining( { blog_id: 123, cart_key: 123 } ),
		} );
	} );

	it( 'charges nothing when the preview cannot be claimed', async () => {
		vi.mocked( claimPreviewSite ).mockRejectedValue( { code: 'preview_site_not_found' } );

		await expect( submitWpcomTransaction( getPayload(), options ) ).rejects.toThrow(
			/couldn’t find your preview site/
		);
		expect( createTransaction ).not.toHaveBeenCalled();
	} );
} );

describe( 'submitWpcomTransaction wait tracking', () => {
	const payload = () =>
		( {
			cart: { products: [] },
			payment: { payment_method: 'WPCOM_Billing_Stripe_Payment_Method' },
		} ) as unknown as WPCOMTransactionEndpointRequestPayload;
	const noAccountOptions = {} as PaymentProcessorOptions;

	beforeEach( () => {
		vi.resetAllMocks();
	} );

	it( 'records the wait and outcome when the request succeeds', async () => {
		vi.mocked( createTransaction ).mockResolvedValue( {
			processing_status: 'success',
		} as never );

		await submitWpcomTransaction( payload(), noAccountOptions );

		expect( recordTracksEvent ).toHaveBeenCalledWith( 'calypso_checkout_transaction_response', {
			duration_ms: expect.any( Number ),
			outcome: 'success',
			processing_status: 'success',
			payment_method: 'WPCOM_Billing_Stripe_Payment_Method',
		} );
	} );

	it( 'records the error code when the request fails', async () => {
		vi.mocked( createTransaction ).mockRejectedValue( { error: 'card_declined' } );

		await expect( submitWpcomTransaction( payload(), noAccountOptions ) ).rejects.toEqual( {
			error: 'card_declined',
		} );

		expect( recordTracksEvent ).toHaveBeenCalledWith( 'calypso_checkout_transaction_response', {
			duration_ms: expect.any( Number ),
			outcome: 'error',
			error_code: 'card_declined',
			payment_method: 'WPCOM_Billing_Stripe_Payment_Method',
		} );
	} );

	it( 'records once when the buyer leaves while the request is in flight, not after', async () => {
		let resolve: ( value: never ) => void = () => {};
		vi.mocked( createTransaction ).mockReturnValue( new Promise( ( r ) => ( resolve = r ) ) );

		const result = submitWpcomTransaction( payload(), noAccountOptions );
		await vi.waitFor( () => expect( createTransaction ).toHaveBeenCalled() );
		window.dispatchEvent( new Event( 'pagehide' ) );
		window.dispatchEvent( new Event( 'pagehide' ) );
		resolve( {} as never );
		await result;
		window.dispatchEvent( new Event( 'pagehide' ) );

		const leftCalls = vi
			.mocked( recordTracksEvent )
			.mock.calls.filter( ( [ name ] ) => name === 'calypso_checkout_transaction_left_waiting' );
		expect( leftCalls ).toEqual( [
			[
				'calypso_checkout_transaction_left_waiting',
				{ elapsed_ms: expect.any( Number ), payment_method: 'WPCOM_Billing_Stripe_Payment_Method' },
			],
		] );
	} );
} );
