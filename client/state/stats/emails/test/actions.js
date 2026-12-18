import { vi } from 'vitest';
import wpcom from 'calypso/lib/wp';
import { EMAIL_STATS_REQUEST } from 'calypso/state/action-types';
import { requestEmailAlltimeStats, requestEmailPeriodStats } from '../actions';

vi.mock( 'calypso/lib/wp', () => ( { default: { site: vi.fn() } } ) );

const siteId = 2916284;
const postId = 2454;

const stateWithRequest = ( request ) => ( {
	stats: { emails: { requests: { [ siteId ]: { [ postId ]: request } } } },
} );

describe( 'actions', () => {
	let site;

	beforeEach( () => {
		site = {
			emailStatsForPeriod: vi.fn( () => Promise.resolve( { timeline: [] } ) ),
			emailStatsAlltime: vi.fn( () => Promise.resolve( {} ) ),
		};
		wpcom.site.mockReturnValue( site );
	} );

	describe( '#requestEmailPeriodStats()', () => {
		test( 'should fetch stats when nothing has been requested', async () => {
			const dispatch = vi.fn();
			await requestEmailPeriodStats(
				siteId,
				postId,
				'hour',
				'opens',
				'2026-12-01'
			)( dispatch, () => stateWithRequest( {} ) );

			expect( site.emailStatsForPeriod ).toHaveBeenCalledTimes( 1 );
			expect( dispatch ).toHaveBeenCalledWith(
				expect.objectContaining( { type: EMAIL_STATS_REQUEST } )
			);
		} );

		test.each( [
			[ 'loaded', { requesting: false, status: 'success' } ],
			[ 'in flight', { requesting: true, status: 'pending' } ],
		] )( 'should not refetch stats already %s for the same date', async ( _, request ) => {
			const dispatch = vi.fn();
			await requestEmailPeriodStats(
				siteId,
				postId,
				'hour',
				'opens',
				'2026-12-01'
			)( dispatch, () => stateWithRequest( { hour: { opens: { '2026-12-01': request } } } ) );

			expect( site.emailStatsForPeriod ).not.toHaveBeenCalled();
			expect( dispatch ).not.toHaveBeenCalled();
		} );

		test( 'should refetch stats after a failed request', async () => {
			await requestEmailPeriodStats(
				siteId,
				postId,
				'hour',
				'opens',
				'2026-12-01'
			)( vi.fn(), () =>
				stateWithRequest( {
					hour: { opens: { '2026-12-01': { requesting: false, status: 'error' } } },
				} )
			);

			expect( site.emailStatsForPeriod ).toHaveBeenCalledTimes( 1 );
		} );

		test( 'should fetch stats for a different date', async () => {
			await requestEmailPeriodStats(
				siteId,
				postId,
				'hour',
				'opens',
				'2026-12-02'
			)( vi.fn(), () =>
				stateWithRequest( {
					hour: { opens: { '2026-12-01': { requesting: false, status: 'success' } } },
				} )
			);

			expect( site.emailStatsForPeriod ).toHaveBeenCalledTimes( 1 );
		} );
	} );

	describe( '#requestEmailAlltimeStats()', () => {
		test( 'should not refetch all-time stats already loaded', async () => {
			await requestEmailAlltimeStats(
				siteId,
				postId,
				'opens'
			)( vi.fn(), () =>
				stateWithRequest( { alltime: { opens: { requesting: false, status: 'success' } } } )
			);

			expect( site.emailStatsAlltime ).not.toHaveBeenCalled();
		} );
	} );
} );
