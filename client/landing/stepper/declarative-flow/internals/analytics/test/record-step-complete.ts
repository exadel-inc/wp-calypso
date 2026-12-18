import { vi } from 'vitest';
import { STEPPER_TRACKS_EVENT_STEP_COMPLETE } from 'calypso/landing/stepper/constants';
import recordStepComplete from '../record-step-complete';

const { recordTracksEvent } = vi.hoisted( () => ( { recordTracksEvent: vi.fn() } ) );
vi.mock( '@automattic/calypso-analytics', () => ( { recordTracksEvent } ) );
vi.mock( '@automattic/viewport', () => ( {
	resolveDeviceTypeByViewPort: () => 'desktop',
} ) );

describe( 'recordStepComplete', () => {
	beforeEach( () => {
		recordTracksEvent.mockClear();
	} );

	it( 'records the step', () => {
		recordStepComplete( { flow: 'onboarding', step: 'plans', optionalProps: { intent: 'build' } } );

		expect( recordTracksEvent ).toHaveBeenCalledTimes( 1 );
		expect( recordTracksEvent ).toHaveBeenCalledWith( STEPPER_TRACKS_EVENT_STEP_COMPLETE, {
			flow: 'onboarding',
			step: 'plans',
			device: 'desktop',
			intent: 'build',
		} );
	} );

	it( 'also records the old slug of a renamed step', () => {
		recordStepComplete( { flow: 'onboarding', step: 'create-site' } );

		expect( recordTracksEvent.mock.calls ).toEqual( [
			[
				STEPPER_TRACKS_EVENT_STEP_COMPLETE,
				{ flow: 'onboarding', step: 'create-site', device: 'desktop' },
			],
			[
				STEPPER_TRACKS_EVENT_STEP_COMPLETE,
				{ flow: 'onboarding', step: 'site-creation-step', device: 'desktop' },
			],
		] );
	} );
} );
