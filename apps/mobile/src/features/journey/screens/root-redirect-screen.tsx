import { Redirect } from 'expo-router';

import { useJourney } from '../providers/journey-provider';

// "/" is the launch URL: it must exist with or without a journey, so it only dispatches.
export default function Index() {
  const { journey } = useJourney();
  return <Redirect href={journey ? '/home' : '/start'} />;
}
