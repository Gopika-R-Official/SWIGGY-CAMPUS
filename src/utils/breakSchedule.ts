import { TimetableSlot, Weekday } from '../types';

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function formatMinutes12h(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${suffix}`;
}

export function formatTime24to12(hhmm: string): string {
  return formatMinutes12h(timeToMinutes(hhmm));
}

export function getGreeting(minutesFromMidnight: number): string {
  const hour = Math.floor((minutesFromMidnight % 1440) / 60);
  if (hour < 12) return 'Good morning!';
  if (hour < 17) return 'Good afternoon!';
  return 'Good evening!';
}

export function getTodayWeekday(): Weekday {
  const dayIndex = new Date().getDay();
  const map: Record<number, Weekday> = {
    0: 'Mon',
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
    6: 'Sat',
  };
  return map[dayIndex] || 'Mon';
}

export interface NextBreakSummary {
  upcomingBreak: TimetableSlot | null;
  nextClassAfterBreak: TimetableSlot | null;
  currentClass: TimetableSlot | null;
  minutesUntilBreak: number;
  breakDurationMinutes: number;
  shouldShowReminder: boolean;
}

export function getNextBreakSummary(
  timetable: TimetableSlot[],
  day: Weekday,
  currentMinutes: number,
  remindersEnabled: boolean,
  reminderLeadMinutes: number,
  dismissedUntilMinutes: number | null
): NextBreakSummary {
  const daySlots = timetable
    .filter((s) => s.day === day)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  const currentClass =
    daySlots.find(
      (s) =>
        (s.activity === 'Class' || s.activity === 'Lab') &&
        timeToMinutes(s.startTime) <= currentMinutes &&
        timeToMinutes(s.endTime) > currentMinutes
    ) || null;

  const breakSlots = daySlots.filter((s) => s.activity === 'Break' || s.activity === 'Lunch');

  // Find next upcoming break (or one just starting within 2 mins)
  const upcomingBreak =
    breakSlots.find((b) => timeToMinutes(b.startTime) >= currentMinutes) || breakSlots[0] || null;

  if (!upcomingBreak) {
    return {
      upcomingBreak: null,
      nextClassAfterBreak: null,
      currentClass,
      minutesUntilBreak: 0,
      breakDurationMinutes: 0,
      shouldShowReminder: false,
    };
  }

  const breakStart = timeToMinutes(upcomingBreak.startTime);
  const breakEnd = timeToMinutes(upcomingBreak.endTime);
  const breakDurationMinutes = Math.max(10, breakEnd - breakStart);
  const minutesUntilBreak =
    breakStart >= currentMinutes
      ? breakStart - currentMinutes
      : 1440 - currentMinutes + breakStart;

  const nextClassAfterBreak =
    daySlots.find(
      (s) =>
        (s.activity === 'Class' || s.activity === 'Lab') &&
        timeToMinutes(s.startTime) >= breakEnd
    ) || null;

  const isDismissed =
    dismissedUntilMinutes !== null && currentMinutes < dismissedUntilMinutes;

  const shouldShowReminder =
    remindersEnabled &&
    !isDismissed &&
    minutesUntilBreak > 0 &&
    minutesUntilBreak <= reminderLeadMinutes;

  return {
    upcomingBreak,
    nextClassAfterBreak,
    currentClass,
    minutesUntilBreak,
    breakDurationMinutes,
    shouldShowReminder,
  };
}
