import { defineProject } from 'vitest/config'

export default defineProject({
	resolve: { tsconfigPaths: true },
	test: {
		globals: true,
		name: { label: 'API', color: 'yellow' },
		setupFiles: ['./vitest.setup.ts'],
		globalSetup: ['./vitest.global-setup.ts'],
	},
})

declare module 'vitest' {
	export interface ProvidedContext {
		url?: string
		port?: number
	}
}
