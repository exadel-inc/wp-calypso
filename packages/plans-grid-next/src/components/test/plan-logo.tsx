/**
 * @vitest-environment jsdom
 */
import {
	type PlanSlug,
	PLAN_BUSINESS,
	PLAN_ECOMMERCE,
	PLAN_ENTERPRISE_GRID_WPCOM,
	PLAN_FREE,
	PLAN_PREMIUM,
} from '@automattic/calypso-products';
import { render } from '@testing-library/react';
import React from 'react';
import { type Mock, vi } from 'vitest';
import { usePlansGridContext } from '../../grid-context';
import PlanLogo from '../plan-logo';
import type { GridPlan } from '../../types';

vi.mock( '../../grid-context', () => ( { usePlansGridContext: vi.fn() } ) );

const renderedGridPlans = [
	{ planSlug: PLAN_FREE },
	{ planSlug: PLAN_PREMIUM },
	{ planSlug: PLAN_BUSINESS, highlightLabel: 'Popular' },
	{ planSlug: PLAN_ECOMMERCE },
	{ planSlug: PLAN_ENTERPRISE_GRID_WPCOM, current: true },
] as GridPlan[];

const gridPlansIndex = Object.fromEntries(
	renderedGridPlans.map( ( gridPlan ) => [ gridPlan.planSlug, gridPlan ] )
);

describe( 'PlanLogo', () => {
	beforeEach( () => {
		( usePlansGridContext as Mock ).mockImplementation( () => ( {
			gridPlansIndex,
			intent: 'plans-default-wpcom',
		} ) );
	} );

	test.each( renderedGridPlans.map( ( { planSlug }, index ) => [ planSlug, index ] ) )(
		'matches snapshot for %s',
		( planSlug, planIndex ) => {
			const { container } = render(
				<PlanLogo
					planSlug={ planSlug as PlanSlug }
					planIndex={ planIndex as number }
					renderedGridPlans={ renderedGridPlans }
				/>
			);

			expect( container ).toMatchSnapshot();
		}
	);

	test( 'matches snapshot as a table cell in signup', () => {
		const { container } = render(
			<table>
				<tbody>
					<tr>
						<PlanLogo
							planSlug={ PLAN_BUSINESS }
							planIndex={ 2 }
							renderedGridPlans={ renderedGridPlans }
							isInSignup
							isTableCell
						/>
					</tr>
				</tbody>
			</table>
		);

		expect( container ).toMatchSnapshot();
	} );

	test( 'matches snapshot for the Woo hosting solutions intent', () => {
		( usePlansGridContext as Mock ).mockImplementation( () => ( {
			gridPlansIndex,
			intent: 'plans-woo-hosting-solutions',
		} ) );

		const { container } = render(
			<PlanLogo
				planSlug={ PLAN_BUSINESS }
				planIndex={ 2 }
				renderedGridPlans={ renderedGridPlans }
			/>
		);

		expect( container ).toMatchSnapshot();
	} );
} );
