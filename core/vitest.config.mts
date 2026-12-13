import { defineProject } from 'vitest/config'

export default defineProject({
	resolve: { tsconfigPaths: true },
	test: {
		globals: true,
		name: { label: 'CORE', color: 'blue' },
		setupFiles: ['./vitest.setup.ts'],
	},
})
