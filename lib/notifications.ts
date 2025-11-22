import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});
export async function initNotifications() {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") {
    const req = await Notifications.requestPermissionsAsync();
    if (req.status !== "granted") return false;
  }

  return true;
}

export async function notifyCall(name: string) {
  try {
    console.log("inside call");
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: "Calling", body: `Calling ${name}...` },
      trigger: null,
    });
    console.log("scheduled call notification id:", id);
  } catch (e) {
    console.warn("notifyCall error", e);
  }
}

export async function notifyMessage(name: string, text: string) {
  await Notifications.scheduleNotificationAsync({
    content: { title: "Message", body: `Message to ${name}: ${text}` },
    trigger: null,
  });
}
