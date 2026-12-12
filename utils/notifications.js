import notifee, { AndroidImportance, TriggerType } from "@notifee/react-native"

class NotificationService {
    async requestPermission() {
        await notifee.requestPermission()
    }

    async createChannel() {
        return await notifee.createChannel({
            id: "default",
            name: "Task Notifications",
            importance: AndroidImportance.HIGH,
            sound: "default",
            vibration: true
        })
    }

    async scheduleNotification(notificationHeader, taskTitle, date) {
        const channelId = await this.createChannel()
        
        if (date.getTime() <= Date.now()) return null
        
        const trigger = { type: TriggerType.TIMESTAMP, timestamp: date.getTime() }
        
        try {
            const id = await notifee.createTriggerNotification(
                {
                    title: notificationHeader,
                    body: taskTitle,
                    android: { 
                        channelId,
                        pressAction: { id: "default" }
                    },
                    ios: { sound: "default" }
                },
                trigger
            )
            return id
        } catch (error) {
            console.error(error)
            return null
        }
    }

    async cancelNotification(notificationId) {
        if (notificationId) {
            await notifee.cancelNotification(notificationId)
        }
    }
    
    async cancelAllNotifications() {
        await notifee.cancelAllNotifications()
    }
}

export default new NotificationService()