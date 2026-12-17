import React, { useMemo, useState } from 'react';
import {
  Clock,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Bell,
  ShieldCheck,
  RotateCcw,
  Calendar,
} from 'lucide-react';
import {
  AppState,
  ClockMode,
  SlotActivityType,
  StudentTab,
  TimetableSlot,
  Weekday,
} from '../../types';
import {
  NextBreakSummary,
  formatMinutes12h,
  formatTime24to12,
  timeToMinutes,
} from '../../utils/breakSchedule';

interface SmartBreaksViewProps {
  state: AppState;
  activeDay: Weekday;
  effectiveDay: Weekday;
  effectiveMinutes: number;
  onChangeDay: (day: Weekday) => void;
  breakSummary: NextBreakSummary;
  onAddSlot: (slot: Omit<TimetableSlot, 'id'>) => void;
  onUpdateSlot: (slot: TimetableSlot) => void;
  onDeleteSlot: (slotId: string) => void;
  onRestoreSampleTimetable: () => void;
  onUpdateReminderPrefs: (enabled: boolean, leadMinutes: 10 | 15 | 20) => void;
  onSetClockMode: (mode: ClockMode) => void;
  onSetDemoDay: (day: Weekday) => void;
  onSetDemoClock: (minutesFromMidnight: number) => void;
  onTriggerDemoReminder: () => void;
  onDismissReminder: () => void;
  onNavigate: (tab: StudentTab) => void;
}

const WEEKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const ACTIVITIES: SlotActivityType[] = ['Class', 'Break', 'Lunch', 'Lab'];

export const SmartBreaksView: React.FC<SmartBreaksViewProps> = ({
  state,
  activeDay,
  effectiveDay,
  effectiveMinutes,
  onChangeDay,
  breakSummary,
  onAddSlot,
  onUpdateSlot,
  onDeleteSlot,
  onRestoreSampleTimetable,
  onUpdateReminderPrefs,
  onSetClockMode,
  onSetDemoDay,
  onSetDemoClock,
  onTriggerDemoReminder,
  onDismissReminder,
  onNavigate,
}) => {
  const [newStart, setNewStart] = useState('15:45');
  const [newEnd, setNewEnd] = useState('16:05');
  const [newActivity, setNewActivity] = useState<SlotActivityType>('Break');
  const [newLabel, setNewLabel] = useState('Evening Snack Break');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<TimetableSlot | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const daySlots = useMemo(
    () =>
      state.timetable
        .filter((s) => s.day === activeDay)
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)),
    [state.timetable, activeDay]
  );

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!newLabel.trim()) {
      setFormError('Please enter an activity name.');
      return;
    }
    if (timeToMinutes(newEnd) <= timeToMinutes(newStart)) {
      setFormError('End time must be after start time.');
      return;
    }
    onAddSlot({
      day: activeDay,
      startTime: newStart,
      endTime: newEnd,
      activity: newActivity,
      label: newLabel.trim(),
    });
    setNewLabel('');
  };

  const startEdit = (slot: TimetableSlot) => {
    setEditingId(slot.id);
    setEditDraft({ ...slot });
  };

  const saveEdit = () => {
    if (!editDraft) return;
    if (timeToMinutes(editDraft.endTime) <= timeToMinutes(editDraft.startTime)) return;
    onUpdateSlot(editDraft);
    setEditingId(null);
    setEditDraft(null);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <p className="text-xs font-medium text-[#FC8019]">
            Smart Breaks · Schedule-Aware Food Planning
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] tracking-tight mt-0.5">
            Plan around your classes, never miss a break
          </h1>
          <p className="text-sm text-[#57534E] mt-1 max-w-2xl">
            Voluntarily add your weekly class and break slots. Swiggy Campus reminds you before a break begins so you can browse without rush.
          </p>
        </div>
        <button
          type="button"
          onClick={onTriggerDemoReminder}
          className="px-4 py-2.5 text-xs font-semibold bg-[#1C1917] text-white rounded-xl hover:bg-[#FC8019] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Bell className="w-4 h-4" />
          Simulate Break Reminder Now
        </button>
      </div>

      {/* Live Reminder Engine Banner */}
      {breakSummary.shouldShowReminder && breakSummary.upcomingBreak ? (
        <div className="p-5 rounded-2xl bg-[#FFF4EB] border border-[#FC8019]/35 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#FC8019] shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-semibold text-[#9A3412]">
                {state.clockMode === 'demo' ? 'Simulated Demo Clock' : 'Real-Time Clock'} · {effectiveDay},{' '}
                {formatMinutes12h(effectiveMinutes)}
              </p>
              <h2 className="text-base font-bold text-[#1C1917] mt-0.5">
                Your break starts in {breakSummary.minutesUntilBreak} minutes. Want to plan your food?
              </h2>
              <p className="text-xs text-[#57534E] mt-1">
                {breakSummary.upcomingBreak.label} ({formatTime24to12(breakSummary.upcomingBreak.startTime)} –{' '}
                {formatTime24to12(breakSummary.upcomingBreak.endTime)}) · {breakSummary.breakDurationMinutes} mins available
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigate('smartpick')}
              className="px-4 py-2 text-xs font-semibold bg-[#FC8019] text-white rounded-lg hover:bg-[#E86F0C]"
            >
              Open SmartPick
            </button>
            <button
              onClick={() => onNavigate('cafes')}
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-[#E8E5DF] rounded-lg"
            >
              Explore food
            </button>
            <button
              onClick={() => onNavigate('collective')}
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-[#E8E5DF] rounded-lg"
            >
              View campus deals
            </button>
            <button
              onClick={onDismissReminder}
              className="px-3 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
            >
              Remind me later
            </button>
          </div>
        </div>
      ) : null}

      {/* Consistent Date & Time Model Controls */}
      <div className="p-4 rounded-xl bg-white border border-[#E8E5DF] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs text-[#57534E]">
            Active Schedule Clock:{' '}
            <span className="font-semibold text-[#1C1917] tabular-nums">
              {state.clockMode === 'demo' ? 'Simulated Demo' : 'Real-Time System'} · {effectiveDay},{' '}
              {formatMinutes12h(effectiveMinutes)}
            </span>
          </p>
          <p className="text-xs text-[#57534E]">
            Next break on {effectiveDay}:{' '}
            <span className="font-semibold text-[#1C1917]">
              {breakSummary.upcomingBreak
                ? `${breakSummary.upcomingBreak.label} at ${formatTime24to12(breakSummary.upcomingBreak.startTime)}`
                : `No remaining breaks scheduled for ${effectiveDay}`}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-0.5 bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg">
            <button
              type="button"
              onClick={() => onSetClockMode('demo')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                state.clockMode === 'demo'
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Simulated Clock
            </button>
            <button
              type="button"
              onClick={() => onSetClockMode('realtime')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                state.clockMode === 'realtime'
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              Real-Time Clock
            </button>
          </div>

          {state.clockMode === 'demo' && (
            <select
              aria-label="Simulated weekday"
              value={state.demoDay}
              onChange={(e) => onSetDemoDay(e.target.value as Weekday)}
              className="px-2.5 py-1.5 text-xs font-semibold bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg text-[#1C1917]"
            >
              {WEEKDAYS.map((d) => (
                <option key={d} value={d}>
                  Demo Day: {d}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => onSetDemoClock(585)}
            className="px-3 py-1.5 text-xs font-medium border border-[#E8E5DF] rounded-lg hover:border-[#FC8019]"
          >
            9:45 AM (Pre-Break)
          </button>
          <button
            type="button"
            onClick={() => onSetDemoClock(705)}
            className="px-3 py-1.5 text-xs font-medium border border-[#E8E5DF] rounded-lg hover:border-[#FC8019]"
          >
            11:45 AM (Pre-Lunch)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Weekly Timetable Editor */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#1C1917]">Weekly Timetable Editor</h2>
                <p className="text-xs text-[#57534E]">
                  Viewing {activeDay} schedule · Reminders track {effectiveDay} under your active clock mode.
                </p>
              </div>
              <button
                type="button"
                onClick={onRestoreSampleTimetable}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E8E5DF] rounded-lg text-[#57534E] hover:text-[#1C1917]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Load Sample Timetable
              </button>
            </div>

            {/* Weekday Tabs */}
            <div className="flex items-center gap-1 p-1 bg-[#FAF9F6] border border-[#E8E5DF] rounded-xl overflow-x-auto">
              {WEEKDAYS.map((day) => {
                const count = state.timetable.filter((s) => s.day === day).length;
                return (
                  <button
                    key={day}
                    onClick={() => onChangeDay(day)}
                    className={`flex-1 min-w-[68px] py-2 px-3 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                      activeDay === day
                        ? 'bg-[#1C1917] text-white'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {day} ({count})
                  </button>
                );
              })}
            </div>

            {/* Timetable Entries */}
            {daySlots.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-[#E8E5DF] rounded-xl">
                <Calendar className="w-8 h-8 text-[#D6D3CD] mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1C1917]">
                  No schedule entries for {activeDay} yet.
                </p>
                <p className="text-xs text-[#78716C] mt-1">
                  Add a class or break period below to enable break reminders.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#F2EFE9] border border-[#E8E5DF] rounded-xl overflow-hidden">
                {daySlots.map((slot) => {
                  const isBreak = slot.activity === 'Break' || slot.activity === 'Lunch';
                  const isEditing = editingId === slot.id && editDraft;

                  if (isEditing && editDraft) {
                    return (
                      <div key={slot.id} className="p-4 bg-[#FAF9F6] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="time"
                          value={editDraft.startTime}
                          onChange={(e) => setEditDraft({ ...editDraft, startTime: e.target.value })}
                          className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#E8E5DF] rounded-lg"
                        />
                        <input
                          type="time"
                          value={editDraft.endTime}
                          onChange={(e) => setEditDraft({ ...editDraft, endTime: e.target.value })}
                          className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#E8E5DF] rounded-lg"
                        />
                        <select
                          value={editDraft.activity}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, activity: e.target.value as SlotActivityType })
                          }
                          className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#E8E5DF] rounded-lg"
                        >
                          {ACTIVITIES.map((a) => (
                            <option key={a} value={a}>{a}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={editDraft.label}
                          onChange={(e) => setEditDraft({ ...editDraft, label: e.target.value })}
                          className="sm:col-span-4 px-2.5 py-1.5 text-xs bg-white border border-[#E8E5DF] rounded-lg"
                        />
                        <div className="sm:col-span-2 flex items-center justify-end gap-1.5">
                          <button
                            onClick={saveEdit}
                            className="p-1.5 rounded-lg bg-[#15803D] text-white"
                            aria-label="Save slot"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(null);
                              setEditDraft(null);
                            }}
                            className="p-1.5 rounded-lg border border-[#E8E5DF] bg-white text-[#57534E]"
                            aria-label="Cancel edit"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={slot.id}
                      className={`px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                        isBreak ? 'bg-[#FFF4EB]/60' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span className="text-xs font-mono tabular-nums text-[#57534E] w-36 shrink-0">
                          {formatTime24to12(slot.startTime)} – {formatTime24to12(slot.endTime)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1C1917] truncate">
                            {slot.label}
                          </p>
                          <p className="text-xs text-[#78716C]">
                            {slot.activity} ·{' '}
                            {timeToMinutes(slot.endTime) - timeToMinutes(slot.startTime)} mins
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isBreak && (
                          <button
                            onClick={() => onNavigate('smartpick')}
                            className="px-2.5 py-1 text-xs font-semibold text-[#FC8019] hover:underline"
                          >
                            Plan break
                          </button>
                        )}
                        <button
                          onClick={() => startEdit(slot)}
                          className="p-1.5 text-[#78716C] hover:text-[#1C1917]"
                          aria-label={`Edit ${slot.label}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteSlot(slot.id)}
                          className="p-1.5 text-[#78716C] hover:text-[#B91C1C]"
                          aria-label={`Delete ${slot.label}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add New Entry Form */}
            <form onSubmit={handleAddSlot} className="pt-3 border-t border-[#E8E5DF] space-y-3">
              <h3 className="text-sm font-bold text-[#1C1917]">
                Add Class or Break to {activeDay}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#78716C] mb-1">Start</label>
                  <input
                    type="time"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#78716C] mb-1">End</label>
                  <input
                    type="time"
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#78716C] mb-1">Type</label>
                  <select
                    value={newActivity}
                    onChange={(e) => setNewActivity(e.target.value as SlotActivityType)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                  >
                    {ACTIVITIES.map((act) => (
                      <option key={act} value={act}>{act}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-[#78716C] mb-1">Label</label>
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="e.g., Afternoon Break"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                    required
                  />
                </div>
                <div className="sm:col-span-2 flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2 px-3 bg-[#FC8019] text-white text-xs font-semibold rounded-lg hover:bg-[#E86F0C] inline-flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
              {formError && <p className="text-xs text-[#B91C1C] font-medium">{formError}</p>}
            </form>
          </div>
        </div>

        {/* Right: Reminder Preferences, Plans & Privacy */}
        <div className="lg:col-span-4 space-y-5">
          {/* Reminder Preferences */}
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1C1917]">Reminder Preferences</h2>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[#1C1917]">Pre-break reminders</p>
                <p className="text-xs text-[#78716C]">Show prompt before scheduled breaks</p>
              </div>
              <input
                type="checkbox"
                checked={state.profile.remindersEnabled}
                onChange={(e) =>
                  onUpdateReminderPrefs(e.target.checked, state.profile.reminderLeadMinutes)
                }
                className="w-4 h-4 accent-[#FC8019]"
              />
            </label>

            <div>
              <p className="text-xs font-medium text-[#57534E] mb-2">
                Remind me before break starts
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([10, 15, 20] as const).map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onUpdateReminderPrefs(state.profile.remindersEnabled, mins)}
                    className={`py-2 text-xs font-semibold rounded-lg border transition-colors tabular-nums ${
                      state.profile.reminderLeadMinutes === mins
                        ? 'bg-[#1C1917] text-white border-[#1C1917]'
                        : 'bg-[#FAF9F6] text-[#57534E] border-[#E8E5DF]'
                    }`}
                  >
                    {mins} mins
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Scheduled Food Plans */}
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold text-[#1C1917]">Previously Scheduled Plans</h2>
            {state.scheduledPlans.length === 0 ? (
              <p className="text-xs text-[#78716C]">No break food plans saved yet.</p>
            ) : (
              <div className="space-y-2.5">
                {state.scheduledPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1C1917] truncate">
                        {plan.itemName} · ₹{plan.price}
                      </p>
                      <p className="text-xs text-[#57534E] truncate">
                        {plan.cafeName} · {plan.breakTime}
                      </p>
                    </div>
                    <button
                      onClick={() => onNavigate('smartpick')}
                      className="text-xs font-semibold text-[#FC8019] hover:underline shrink-0"
                    >
                      Re-plan
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Privacy Guarantees */}
          <div className="bg-[#F0FDF4] border border-[#15803D]/25 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#15803D]">
              <ShieldCheck className="w-4 h-4" />
              <h3 className="text-sm font-bold">Student Control & Privacy</h3>
            </div>
            <ul className="text-xs text-[#1C1917]/80 space-y-1.5 leading-relaxed">
              <li>· Timetable entries are 100% voluntary and stored locally in demo mode.</li>
              <li>· Zero access to academic records or college ERP systems.</li>
              <li>· Swiggy Campus never places an order automatically.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
