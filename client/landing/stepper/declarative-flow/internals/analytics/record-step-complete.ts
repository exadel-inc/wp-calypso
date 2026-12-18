import { recordTracksEvent } from '@automattic/calypso-analytics';
import { resolveDeviceTypeByViewPort } from '@automattic/viewport';
import { STEPPER_TRACKS_EVENT_STEP_COMPLETE } from 'calypso/landing/stepper/constants';
import { getStepOldSlug } from 'calypso/landing/stepper/declarative-flow/helpers/get-step-old-slug';

export interface RecordStepCompleteProps {
	flow: string;
	step: string;
	optionalProps?: Record< string, string | number | null | boolean >;
}

const recordStepComplete = ( { flow, step, optionalProps }: RecordStepCompleteProps ) => {
	const eventProps = {
		flow,
		step,
		device: resolveDeviceTypeByViewPort(),
		...optionalProps,
	};
	recordTracksEvent( STEPPER_TRACKS_EVENT_STEP_COMPLETE, eventProps );

	const stepOldSlug = getStepOldSlug( step );
	if ( stepOldSlug ) {
		recordTracksEvent( STEPPER_TRACKS_EVENT_STEP_COMPLETE, { ...eventProps, step: stepOldSlug } );
	}
};

export default recordStepComplete;
