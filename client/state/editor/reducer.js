import { withStorageKey } from '@automattic/state-utils';
import { EDITOR_STOP } from 'calypso/state/action-types';
import { combineReducers } from 'calypso/state/utils';
import imageEditor from './image-editor/reducer';

/**
 * Returns the updated editor post ID state after an action has been
 * dispatched.
 * @param  {Object} state  Current state
 * @param  {Object} action Action payload
 * @returns {Object}        Updated state
 */
export function postId( state = null, action ) {
	switch ( action.type ) {
		case EDITOR_STOP:
			return null;
	}

	return state;
}

const combinedReducer = combineReducers( {
	postId,
	imageEditor,
} );

export default withStorageKey( 'editor', combinedReducer );
