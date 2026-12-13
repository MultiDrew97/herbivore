import { defineConfig } from 'eslint/config'
import baseCfg from '../eslint.config.mjs'
import react from 'eslint-plugin-react'
import reactNative from 'eslint-plugin-react-native'
import reactHooks from 'eslint-plugin-react-hooks'

export default defineConfig([
	baseCfg,
	reactHooks.configs.flat.recommended,
	// react.configs.flat.all,
	{
		files: ['src/**/*.{js,jsx,ts,tsx}', 'spec/**/*.{js,jsx,ts,tsx}'],
		plugins: {
			react: react,
			'react-native': reactNative,
			'react-hoooks': reactHooks,
		},

		settings: {
			react: {
				version: 'detect',
			},
		},

		rules: {
			'react-native/no-raw-text': [
				'error',
				{
					skip: ['ThemedText', 'NativeTabs.Trigger.Label', 'Stack.Screen.Title'],
				},
			],
			// 'react/react-in-jsx-scope': 'off',
			// 'react/jsx-filename-extension': [1, { extensions: ['jsx', 'tsx'] }],
			// 'react/jsx-indent': [1, 'tab'],
			// 'react/jsx-indent-props': [1, 'tab'],
			// 'react/prop-types': 'off',
			'react-native/no-inline-styles': 'warn',
			'react-native/no-unused-styles': 'warn',
			'react-native/no-color-literals': 'off',
		},
	},
])
