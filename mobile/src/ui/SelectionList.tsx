import { PropsWithChildren, useCallback, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, View, ViewProps } from 'react-native'
import Icon from './Icon'

type SelectionItem<T> = {
	/** The index of the item. Acts like an ID value */
	index: number
	/** The string to display in the list */
	label: string
	/** The actual value related to the  */
	value: T
}
type SelectionListProps<T> = PropsWithChildren<
	Readonly<{
		multiple?: boolean
		items: SelectionItem<T>[]
		onSelectionChanged: (selected: SelectionItem<T>[]) => void
		itemStyle?: TouchableOpacityProps['style']
	}>
> &
	Pick<ViewProps, 'testID' | 'style'>
export default function SelectionList<T>({
	items,
	style,
	itemStyle,
	testID,
	onSelectionChanged,
	multiple,
}: SelectionListProps<T>) {
	const [currentSel, setCurrentSel] = useState<Set<number>>(new Set<number>())

	const selectionChanged = useCallback(
		(item: SelectionItem<T>) => {
			const newSel = multiple ? new Set(currentSel) : new Set<number>()

			const updateSel = (currentSel.has(item.index) ? newSel.delete : newSel.add).bind(newSel)

			updateSel(item.index)

			setCurrentSel(newSel)
			onSelectionChanged(items.filter(({ index }) => newSel.has(index)))
		},
		[items, multiple, onSelectionChanged, currentSel]
	)

	return (
		<View
			testID={testID}
			style={[styles.container, style]}>
			{items.map((item) => (
				<TouchableOpacity
					key={item.index}
					testID={`list-item-${item.index}`}
					aria-selected={currentSel.has(item.index)}
					aria-checked={currentSel.has(item.index)}
					style={[styles.itemContainer, itemStyle]}
					onPress={() => selectionChanged(item)}>
					<Icon
						testID={`list-icon-${item.index}`}
						name={currentSel.has(item.index) ? 'checkmark' : 'square'}
						style={styles.icon}
					/>
					<Text key={item.index}>{item.label}</Text>
				</TouchableOpacity>
			))}
		</View>
	)
}

const styles = StyleSheet.create({
	container: {
		alignItems: 'flex-start',
	},
	icon: {
		marginInlineEnd: 4,
	},
	itemContainer: {
		alignSelf: 'flex-start',
		flexDirection: 'row',
		justifyContent: 'space-evenly',
	},
})
