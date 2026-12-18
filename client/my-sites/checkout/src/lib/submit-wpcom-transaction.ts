import { claimPreviewSite, createTransaction } from '@automattic/api-core';
import { translate } from 'i18n-calypso';
import { recordTracksEvent } from 'calypso/lib/analytics/tracks';
import { createWpcomAccountBeforeTransaction } from './create-wpcom-account-before-transaction';
import type { PaymentProcessorOptions } from '../types/payment-processors';
import type {
	WPCOMTransactionEndpointRequestPayload,
	WPCOMTransactionEndpointResponse,
} from '@automattic/wpcom-checkout';

async function claimPreviewBeforeTransaction( claimPreviewId: number ): Promise< void > {
	try {
		await claimPreviewSite( claimPreviewId );
	} catch ( error ) {
		switch ( ( error as { code?: string } ).code ) {
			case 'preview_site_not_ready':
			case 'preview_site_busy':
				throw new Error(
					translate( 'Your preview site is still being set up. Try again in a minute.' ),
					{ cause: error }
				);
			case 'preview_site_not_found':
				throw new Error(
					translate(
						'We couldn’t find your preview site. If you already kept it, it’s in your account. If not, open the link you were given again in this browser, then try again.'
					),
					{ cause: error }
				);
			default:
				throw error;
		}
	}
}

/**
 * Submit a transaction to the WPCOM transactions endpoint.
 *
 * Please do not alter payload inside this function if possible to retain type
 * safety. Instead, alter `createTransactionEndpointRequestPayload` or add a
 * new type safe function that works similarly (see
 * `createWpcomAccountBeforeTransaction`).
 */
export default async function submitWpcomTransaction(
	payload: WPCOMTransactionEndpointRequestPayload,
	transactionOptions: PaymentProcessorOptions
): Promise< WPCOMTransactionEndpointResponse > {
	if ( transactionOptions.createUserAndSiteBeforeTransaction ) {
		payload.cart = await createWpcomAccountBeforeTransaction( payload.cart, transactionOptions );
	}

	// Claiming needs the account. If it fails, nothing is charged.
	if ( transactionOptions.claimPreviewId ) {
		await claimPreviewBeforeTransaction( transactionOptions.claimPreviewId );
	}

	return createTransactionAndRecordWait( payload );
}

async function createTransactionAndRecordWait(
	payload: WPCOMTransactionEndpointRequestPayload
): Promise< WPCOMTransactionEndpointResponse > {
	const paymentMethod = payload.payment?.payment_method;
	const startTime = Date.now();
	let hasLeft = false;
	// `pagehide` covers unloads where Safari skips `visibilitychange`.
	const onLeave = ( event: Event ) => {
		if (
			hasLeft ||
			( event.type === 'visibilitychange' && document.visibilityState !== 'hidden' )
		) {
			return;
		}
		hasLeft = true;
		recordTracksEvent( 'calypso_checkout_transaction_left_waiting', {
			elapsed_ms: Date.now() - startTime,
			payment_method: paymentMethod,
		} );
	};
	document.addEventListener( 'visibilitychange', onLeave );
	window.addEventListener( 'pagehide', onLeave );

	try {
		const response = await createTransaction( payload );
		const processingStatus = ( response as { processing_status?: string } | undefined )
			?.processing_status;
		recordTracksEvent( 'calypso_checkout_transaction_response', {
			duration_ms: Date.now() - startTime,
			outcome: 'success',
			...( processingStatus ? { processing_status: processingStatus } : {} ),
			payment_method: paymentMethod,
		} );
		return response;
	} catch ( error ) {
		const { error: errorCode, code } = ( error ?? {} ) as { error?: string; code?: string };
		recordTracksEvent( 'calypso_checkout_transaction_response', {
			duration_ms: Date.now() - startTime,
			outcome: 'error',
			error_code: errorCode ?? code,
			payment_method: paymentMethod,
		} );
		throw error;
	} finally {
		document.removeEventListener( 'visibilitychange', onLeave );
		window.removeEventListener( 'pagehide', onLeave );
	}
}
