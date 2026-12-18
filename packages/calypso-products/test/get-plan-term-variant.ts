import {
	PLAN_BUSINESS,
	PLAN_BUSINESS_2_YEARS,
	PLAN_BUSINESS_MONTHLY,
	PLAN_JETPACK_PERSONAL,
	PLAN_JETPACK_PERSONAL_MONTHLY,
	PLAN_PERSONAL,
	PLAN_PERSONAL_MONTHLY,
	TERM_ANNUALLY,
	TERM_BIENNIALLY,
	TERM_CENTENNIALLY,
	TERM_MONTHLY,
} from '../src/constants';
import { getPlanSlugForTermVariant } from '../src/get-plan-term-variant';
import type { PlanSlug } from '../src/types';

describe( 'getPlanSlugForTermVariant', () => {
	test( 'should return the variant of the same plan type for the given term', () => {
		expect( getPlanSlugForTermVariant( PLAN_BUSINESS, TERM_MONTHLY ) ).toBe(
			PLAN_BUSINESS_MONTHLY
		);
		expect( getPlanSlugForTermVariant( PLAN_BUSINESS_MONTHLY, TERM_BIENNIALLY ) ).toBe(
			PLAN_BUSINESS_2_YEARS
		);
		expect( getPlanSlugForTermVariant( PLAN_BUSINESS_2_YEARS, TERM_ANNUALLY ) ).toBe(
			PLAN_BUSINESS
		);
	} );

	test( 'should return the same slug when asked for the plan own term', () => {
		expect( getPlanSlugForTermVariant( PLAN_BUSINESS, TERM_ANNUALLY ) ).toBe( PLAN_BUSINESS );
	} );

	test( 'should not match plans of the same type from a different group', () => {
		expect( getPlanSlugForTermVariant( PLAN_JETPACK_PERSONAL, TERM_MONTHLY ) ).toBe(
			PLAN_JETPACK_PERSONAL_MONTHLY
		);
		expect( getPlanSlugForTermVariant( PLAN_PERSONAL, TERM_MONTHLY ) ).toBe(
			PLAN_PERSONAL_MONTHLY
		);
	} );

	test( 'should return undefined when no variant exists for the given term', () => {
		expect( getPlanSlugForTermVariant( PLAN_BUSINESS, TERM_CENTENNIALLY ) ).toBeUndefined();
	} );

	test( 'should return undefined for an unknown plan slug', () => {
		expect( getPlanSlugForTermVariant( 'unknown-plan' as PlanSlug, TERM_MONTHLY ) ).toBeUndefined();
	} );
} );
