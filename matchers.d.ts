// Contains custom matchers and Vitest customizations
import 'vitest'
import { type AxiosResponse } from 'axios'
import { Assertion } from 'vitest'

declare module 'vitest' {
	interface Matchers<R extends Promise = Promise<void>, T = unknown> extends CustomMatchers {
		toMatchResponse: <E extends AxiosResponse>(expected: Partial<E>) => R
	}
}
