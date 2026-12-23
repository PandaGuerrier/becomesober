import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ACCENT } from '@/constants/theme';

import { dayLabel, timeLabel } from '../lib/time';

/** Any moment, past or future: someone may have stopped last week, or plan the 1st of January. */
export function DateField({ value, onChange }: { value: Date; onChange: (date: Date) => void }) {
  if (Platform.OS === 'ios') {
    return (
      <View className="items-center rounded-full py-3" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
        <DateTimePicker
          value={value}
          mode="datetime"
          display="compact"
          locale="fr-FR"
          themeVariant="dark"
          accentColor={ACCENT.solid}
          onValueChange={(_event, date) => onChange(date)}
        />
      </View>
    );
  }

  const openTime = (day: Date) =>
    DateTimePickerAndroid.open({
      value: day,
      mode: 'time',
      is24Hour: true,
      onValueChange: (_event, date) => onChange(date),
    });
  const openDay = () =>
    DateTimePickerAndroid.open({
      value,
      mode: 'date',
      onValueChange: (_event, date) => {
        onChange(date);
        openTime(date);
      },
    });

  return <Button title={`${dayLabel(value)} à ${timeLabel(value)}`} variant="outline" onPress={openDay} />;
}
