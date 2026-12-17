import React, { useState } from 'react';
import { Bell, CheckCircle2, RotateCcw, User, Wallet } from 'lucide-react';
import {
  AppState,
  BudgetTier,
  StudentProfile,
  StudentTab,
} from '../../types';
import { getTotalAvailableWalletBalance } from '../../utils/walletCredits';
import { formatRelativeTimestamp } from '../../utils/timeFormat';

interface ProfileViewProps {
  state: AppState;
  nowMs: number;
  onUpdateProfile: (profile: StudentProfile) => void;
  onMarkAllNotificationsRead: () => void;
  onNavigate: (tab: StudentTab) => void;
  onOpenCafe: (cafeId: string) => void;
  onResetDemoData: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  nowMs,
  onUpdateProfile,
  onMarkAllNotificationsRead,
  onNavigate,
  onOpenCafe,
  onResetDemoData,
}) => {
  const [draft, setDraft] = useState<StudentProfile>(state.profile);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const cafeMap = new Map(state.cafes.map((c) => [c.id, c]));
  const totalWallet = getTotalAvailableWalletBalance(
    state.rewardCredits,
    state.profile.studentDemoId
  );
  const studentCreditsCount = state.rewardCredits.filter(
    (r) => !r.studentDemoId || r.studentDemoId === state.profile.studentDemoId
  ).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draft);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#FC8019]">
            Student Profile & Notification Centre
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] tracking-tight mt-0.5">
            {state.profile.name}
          </h1>
          <p className="text-xs text-[#57534E] mt-0.5">
            {state.profile.campusName} · Demo ID {state.profile.studentDemoId}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemoData}
          className="px-4 py-2.5 text-xs font-semibold border border-[#E8E5DF] bg-white text-[#1C1917] rounded-xl hover:border-[#B91C1C] hover:text-[#B91C1C] transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Preferences Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#F2EFE9]">
            <User className="w-5 h-5 text-[#FC8019]" />
            <h2 className="text-lg font-bold text-[#1C1917]">Food & Reminder Preferences</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Student Name (Demo)
              </label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E8E5DF] rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Campus
              </label>
              <input
                type="text"
                value={draft.campusShortName}
                onChange={(e) => setDraft({ ...draft, campusShortName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E8E5DF] rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Dietary Preference
              </label>
              <select
                value={draft.dietaryPreference}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    dietaryPreference: e.target.value as StudentProfile['dietaryPreference'],
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E8E5DF] rounded-xl"
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-vegetarian">Non-vegetarian</option>
                <option value="Anything">Anything</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Usual Break Budget
              </label>
              <select
                value={draft.budgetPreference}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    budgetPreference: e.target.value as BudgetTier,
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E8E5DF] rounded-xl"
              >
                <option value="under-50">₹0–₹50</option>
                <option value="50-70">Above ₹50–₹70</option>
                <option value="70-100">Above ₹70–₹100</option>
                <option value="100-150">Above ₹100–₹150</option>
              </select>
            </div>
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#1C1917]">Smart Break Reminders</p>
              <p className="text-xs text-[#57534E]">
                Notify {draft.reminderLeadMinutes} mins before upcoming timetable breaks
              </p>
            </div>
            <input
              type="checkbox"
              checked={draft.remindersEnabled}
              onChange={(e) => setDraft({ ...draft, remindersEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#FC8019]"
            />
          </label>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold bg-[#FC8019] text-white rounded-xl hover:bg-[#E86F0C] transition-colors"
            >
              Save Preferences
            </button>
            {savedFeedback && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                <CheckCircle2 className="w-4 h-4" />
                Preferences saved
              </span>
            )}
          </div>
        </form>

        {/* Right: Saved Cafes + Collective Rewards + Notifications */}
        <div className="lg:col-span-5 space-y-6">
          {/* Reward Wallet */}
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#78716C]">Simulated Rewards Wallet</p>
              <p className="text-2xl font-bold text-[#15803D] tabular-nums mt-0.5">
                ₹{totalWallet}
              </p>
              <p className="text-xs text-[#57534E] mt-0.5">
                {studentCreditsCount} simulated reward credits
              </p>
            </div>
            <button
              onClick={() => onNavigate('collective')}
              className="px-4 py-2 text-xs font-semibold bg-[#F0FDF4] text-[#15803D] border border-[#15803D]/25 rounded-xl inline-flex items-center gap-1.5"
            >
              <Wallet className="w-4 h-4" />
              View Rewards
            </button>
          </div>

          {/* Saved Cafes */}
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-bold text-[#1C1917]">Saved Cafes</h3>
            {state.profile.savedCafeIds.length === 0 ? (
              <p className="text-xs text-[#78716C]">
                Heart any cafe on Explore Cafes to keep it here.
              </p>
            ) : (
              <div className="space-y-2">
                {state.profile.savedCafeIds.map((id) => {
                  const cafe = cafeMap.get(id);
                  if (!cafe) return null;
                  return (
                    <button
                      key={id}
                      onClick={() => onOpenCafe(id)}
                      className="w-full text-left p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E5DF] hover:border-[#FC8019] flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#1C1917]">{cafe.name}</p>
                        <p className="text-xs text-[#57534E]">{cafe.prepEstimate}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#FC8019]">Open menu</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notification Centre */}
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#FC8019]" />
                <h3 className="text-base font-bold text-[#1C1917]">Notification Centre</h3>
              </div>
              <button
                onClick={onMarkAllNotificationsRead}
                className="text-xs font-semibold text-[#FC8019] hover:underline"
              >
                Mark all read
              </button>
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {state.notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                    notif.read
                      ? 'bg-[#FAF9F6] border-[#E8E5DF]'
                      : 'bg-[#FFF4EB]/60 border-[#FC8019]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-[#1C1917]">{notif.title}</p>
                    <span className="text-[11px] text-[#78716C] shrink-0">
                      {formatRelativeTimestamp(notif.createdAt, nowMs)}
                    </span>
                  </div>
                  <p className="text-[#57534E] leading-relaxed">{notif.message}</p>
                  {notif.actionTab && (
                    <button
                      onClick={() => onNavigate(notif.actionTab!)}
                      className="text-xs font-semibold text-[#FC8019] hover:underline pt-1 inline-block"
                    >
                      Open section
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
