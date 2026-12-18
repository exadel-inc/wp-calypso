/**
 * @vitest-environment jsdom
 */
import { loadScript } from '@automattic/load-script';
import { vi } from 'vitest';
import { FACEBOOK_TRACKING_SCRIPT_URL, TWITTER_TRACKING_SCRIPT_URL } from '../constants';
import { loadTrackingScripts } from '../load-tracking-scripts';

vi.mock( '@automattic/load-script', () => ( { loadScript: vi.fn() } ) );

vi.mock( 'calypso/lib/analytics/tracker-buckets', () => ( {
	mayWeTrackByTracker: ( tracker ) => [ 'facebook', 'twitter' ].includes( tracker ),
	mayWeInitTracker: ( tracker ) => [ 'facebook', 'twitter' ].includes( tracker ),
} ) );

describe( 'loadTrackingScripts', () => {
	test( 'resolves and initializes trackers when a tracking script fails to load', async () => {
		loadScript.mockImplementation( ( src ) =>
			src === FACEBOOK_TRACKING_SCRIPT_URL
				? Promise.reject( new Error( 'ERR_BLOCKED_BY_CLIENT' ) )
				: Promise.resolve()
		);
		const twq = vi.spyOn( window, 'twq' );

		await expect( loadTrackingScripts() ).resolves.toEqual( [
			FACEBOOK_TRACKING_SCRIPT_URL,
			TWITTER_TRACKING_SCRIPT_URL,
		] );
		expect( twq ).toHaveBeenCalledWith( 'init', expect.anything() );
	} );
} );
