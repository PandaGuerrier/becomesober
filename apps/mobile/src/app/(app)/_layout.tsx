import AppTabs from '@/components/app-tabs';
import { useShareSobriety } from '@/features/friends/hooks/use-share-sobriety';
import { usePushNotifications } from '@/hooks/use-push-notifications';

export default function AppLayout() {
  usePushNotifications();
  useShareSobriety();

  return <AppTabs />;
}
