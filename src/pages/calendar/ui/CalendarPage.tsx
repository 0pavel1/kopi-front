import { CalendarHeatmap } from '@/widgets/calendar-heatmap';

interface CalendarPageProps {
  year: number;
  month: number;
  day: number | null;
  onChangeMonth: (year: number, month: number) => void;
  onSelectDay: (day: number | null) => void;
}

export function CalendarPage({
  year,
  month,
  day,
  onChangeMonth,
  onSelectDay,
}: CalendarPageProps) {
  return (
    <section>
      <CalendarHeatmap
        year={year}
        month1Based={month}
        selectedDay={day}
        onChangeMonth={onChangeMonth}
        onSelectDay={onSelectDay}
      />
    </section>
  );
}
