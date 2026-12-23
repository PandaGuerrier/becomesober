import * as Linking from "expo-linking";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";

import { useAuth } from "@/features/auth/providers/auth-provider";
import { CHECK_IN_URL } from "@/features/journey/lib/reminders";
import { devicePushToken, INBOX_URL, pushApi, TALK_URL } from "@/lib/push";

// As the API sends them in the notification's data, and as the local reminder sets it.
const FRIENDS_URL = "becomesober://friends";

function open(response: Notifications.NotificationResponse | null) {
  const url = response?.notification.request.content.data?.url;
  if (typeof url !== "string") return;
  // A store page (new version announcement): straight to it, not into the app.
  if (url.startsWith("https://")) {
    Linking.openURL(url).catch(() => {});
    return;
  }
  if (url === FRIENDS_URL) router.push("/friends");
  else if (url === CHECK_IN_URL) router.push("/checkin");
  else if (url === TALK_URL) router.navigate("/talk");
  else if (url.startsWith(INBOX_URL))
    router.navigate({ pathname: "/inbox/[id]", params: { id: url.slice(INBOX_URL.length) } });
}

/** Registers this device for the signed-in user's pushes and opens what a tapped one points to. */
export function usePushNotifications() {
  const { token, user } = useAuth();
  const ready = !!user?.profileCompleted;

  useEffect(() => {
    if (!token || !ready) return;
    (async () => {
      const pushToken = await devicePushToken();
      if (pushToken) await pushApi.register(token, pushToken);
    })().catch((error) => console.warn("Push registration failed", error));
  }, [token, ready]);

  useEffect(() => {
    // A tap that cold-started the app, then the ones while it runs.
    open(Notifications.getLastNotificationResponse());
    Notifications.clearLastNotificationResponse();

    const subscription =
      Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  }, []);
}
