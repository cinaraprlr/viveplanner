import React from "react"
import { View, Text, TouchableOpacity, FlatList } from "react-native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { useLanguage } from "../contexts/LanguageContext"
import { useTheme } from "../contexts/ThemeContext"

const ITEM_WIDTH = Math.min(wp("16%"), 64)
const ITEM_GAP = Math.min(wp("2%"), 8)
const TOTAL_ITEM_SIZE = ITEM_WIDTH + ITEM_GAP

const DateItem = React.memo(({ item, isSelected, isNewMonth, onPress }) => {
    const { theme } = useTheme()
    const { t } = useLanguage()
    const daysOfWeek = t("daysOfWeek")

    return (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
            {isNewMonth && <View style={{ width: Math.min(wp("1%"), 4), height: "80%", marginRight: Math.min(wp("2%"), 8), borderRadius: 2, backgroundColor: theme.primary }} />}
            <TouchableOpacity onPress={() => onPress(item)}>
                <View style={{ width: ITEM_WIDTH, height: ITEM_WIDTH, borderRadius: Math.min(wp("4%"), 16), backgroundColor: isSelected ? theme.primary : theme.seperator, gap: Math.min(hp("0.5%"), 4), alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: Math.min(wp("3%"), 12), fontWeight: "600", color: isSelected ? "#ffffff" : theme.subtext }}>
                        {daysOfWeek[item.getDay()]}
                    </Text>
                    <Text style={{ fontSize: Math.min(wp("4.5%"), 18), fontWeight: "800", color: isSelected ? "#ffffff" : theme.text }}>
                        {item.getDate()}
                    </Text>
                </View>
            </TouchableOpacity>
        </View>
    )
})

const CalendarStrip = ({ calendarListRef, weekDays, selectedDate, onDateSelect, onViewableItemsChanged, viewabilityConfig, formatDate }) => {
    const renderCalendarItem = React.useCallback(({ item, index }) => {
        const isSelected = formatDate(item) === formatDate(selectedDate)
        const prevItem = index > 0 ? weekDays[index - 1] : null
        const isNewMonth = prevItem && item.getMonth() !== prevItem.getMonth()
        return <DateItem item={item} isSelected={isSelected} isNewMonth={isNewMonth} onPress={onDateSelect} formatDate={formatDate} />
    }, [selectedDate, onDateSelect, weekDays, formatDate])

    const getItemLayout = (data, index) => ({ length: TOTAL_ITEM_SIZE, offset: TOTAL_ITEM_SIZE * index, index })

    return (
        <View>
            <FlatList
                ref={calendarListRef}
                data={weekDays}
                keyExtractor={(item) => formatDate(item)}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: Math.min(wp("4%"), 16), gap: ITEM_GAP }}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                getItemLayout={getItemLayout}
                renderItem={renderCalendarItem}
                windowSize={7}
                initialNumToRender={15}
                maxToRenderPerBatch={10}
            />
        </View>
    )
}

export default CalendarStrip