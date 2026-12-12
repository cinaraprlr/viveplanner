import { useEffect, useRef } from "react"
import { View, Text, TouchableOpacity, FlatList } from "react-native"
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from "react-native-responsive-screen"
import { useTheme } from "../contexts/ThemeContext"

const TimePicker = ({ selectedHour, setSelectedHour, selectedMinute, setSelectedMinute }) => {
    const { theme } = useTheme()
    const itemHeight = Math.min(hp("3.5%"), 28)
    const visibleItems = 5
    const pickerHeight = itemHeight * visibleItems
    const contentPadding = itemHeight * Math.floor(visibleItems / 2)
    const hourRef = useRef(null)
    const minuteRef = useRef(null)
    const isScrollingHour = useRef(false)
    const isScrollingMinute = useRef(false)
    const hours = Array.from({ length: 24 }, (_, i) => i)
    const minutes = Array.from({ length: 60 }, (_, i) => i)

    useEffect(() => {
        if (hourRef.current && !isScrollingHour.current) {
            hourRef.current.scrollToOffset({ offset: selectedHour * itemHeight, animated: true })
        }
    }, [selectedHour, itemHeight])

    useEffect(() => {
        if (minuteRef.current && !isScrollingMinute.current) {
            minuteRef.current.scrollToOffset({ offset: selectedMinute * itemHeight, animated: true })
        }
    }, [selectedMinute, itemHeight])

    const hourLayout = (data, index) => ({ length: itemHeight, offset: itemHeight * index, index })
    const minuteLayout = (data, index) => ({ length: itemHeight, offset: itemHeight * index, index })

    const renderItem = (item, isHour) => {
        const isFocused = isHour ? item === selectedHour : item === selectedMinute
        
        return (
            <TouchableOpacity onPress={() => isHour ? setSelectedHour(item) : setSelectedMinute(item)} style={{ height: itemHeight, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: Math.min(wp("4.5%"), 18), fontWeight: "600", color: isFocused ? theme.primary : theme.subtext, opacity: isFocused ? 1 : 0.4 }}>
                    {item.toString().padStart(2, "0")}
                </Text>
            </TouchableOpacity>
        )
    }

    return (
        <View style={{ paddingHorizontal: Math.min(wp("4%"), 16), borderRadius: Math.min(wp("4%"), 16), backgroundColor: theme.background, borderWidth: 1, borderColor: theme.seperator, flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
            <View style={{ position: "absolute", top: contentPadding, left: Math.min(wp("8%"), 32), right: Math.min(wp("8%"), 32), height: itemHeight, backgroundColor: theme.seperator, borderRadius: Math.min(wp("4%"), 16), zIndex: 0 }} />
            <FlatList
                ref={hourRef}
                data={hours}
                keyExtractor={(item) => `h-${item}`}
                renderItem={({ item }) => renderItem(item, true)}
                snapToInterval={itemHeight}
                decelerationRate="fast"
                showsVerticalScrollIndicator={false}
                style={{ height: pickerHeight }}
                contentContainerStyle={{ paddingVertical: contentPadding }}
                getItemLayout={hourLayout}
                initialScrollIndex={selectedHour}
                initialNumToRender={visibleItems + 2}
                windowSize={visibleItems * 2}
                removeClippedSubviews={true}
                onScrollBeginDrag={() => { isScrollingHour.current = true }}
                onMomentumScrollEnd={(event) => {
                    const index = Math.round(event.nativeEvent.contentOffset.y / itemHeight)
                    const newHour = hours[Math.max(0, Math.min(hours.length - 1, index))]
                    setSelectedHour(newHour)
                    isScrollingHour.current = false
                }}
            />
            <Text style={{ fontSize: Math.min(wp("4.5%"), 18), fontWeight: "600", color: theme.primary }}>
                :
            </Text>
            <FlatList
                ref={minuteRef}
                data={minutes}
                keyExtractor={(item) => `m-${item}`}
                renderItem={({ item }) => renderItem(item, false)}
                snapToInterval={itemHeight}
                decelerationRate="fast"
                showsVerticalScrollIndicator={false}
                style={{ height: pickerHeight }}
                contentContainerStyle={{ paddingVertical: contentPadding }}
                getItemLayout={minuteLayout}
                initialScrollIndex={selectedMinute}
                initialNumToRender={visibleItems + 2}
                windowSize={visibleItems * 2}
                removeClippedSubviews={true}
                onScrollBeginDrag={() => { isScrollingMinute.current = true }}
                onMomentumScrollEnd={(event) => {
                    const index = Math.round(event.nativeEvent.contentOffset.y / itemHeight)
                    const newMinute = minutes[Math.max(0, Math.min(minutes.length - 1, index))]
                    setSelectedMinute(newMinute)
                    isScrollingMinute.current = false
                }}
            />
        </View>
    )
}

export default TimePicker