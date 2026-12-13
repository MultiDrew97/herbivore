import { defineProject } from 'vitest/config'

export default defineProject({
	resolve: { tsconfigPaths: true },
	test: {
		globals: true,
		name: { label: 'LOG', color: 'green' },
		setupFiles: ['./vitest.setup.ts'],
	},
})
