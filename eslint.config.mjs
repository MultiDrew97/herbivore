import { defineConfig } from 'eslint/config'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'
import { configs, parser } from 'typescript-eslint'

const __filename = fileURLToPath(import.meta.url)

const FILE_PATHS_MAP = {
	root: dirname(__filename),
	source: '**/src/**/*.{js,jsx,ts,tsx}',
	tests: '**/spec/*.{ts,js,tsx,jsx}',
	nodeModules: '**/node_modules',
}

export default defineConfig([
	{
		// Globally ignore node_modules explicitly so it isn't accidelty brought
		// in by any lint config changes
		ignores: [FILE_PATHS_MAP.nodeModules],
	},
	{
		basePath: FILE_PATHS_MAP.root,
		files: [FILE_PATHS_MAP.source],
		extends: [...configs.recommendedTypeCheckedOnly],
		languageOptions: {
			parser: parser,
			ecmaVersion: 'latest',
			sourceType: 'module',
			parserOptions: {
				projectService: true,
				ecmaFeatures: {
					jsx: true,
				},
			},
		},
		rules: {
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
			'@typescript-eslint/no-unsafe-*': 'off',
			'@typescript-eslint/no-explicit-any': ['error', { ignoreRestArgs: true, fixToUnknown: true }],
			'@typescript-eslint/no-unused-vars': [
				'warn',
				{
					argsIgnorePattern: '^_',
					varsIgnorePattern: '^_',
				},
			],
		},
	},
	{
		basePath: FILE_PATHS_MAP.root,
		files: [FILE_PATHS_MAP.tests],
		extends: [configs.recommendedTypeCheckedOnly],
		languageOptions: {
			parser: parser,
			ecmaVersion: 'latest',
			sourceType: 'module',
			parserOptions: {
				projectService: true,
				ecmaFeatures: {
					jsx: true,
				},
			},
		},
	},
])
