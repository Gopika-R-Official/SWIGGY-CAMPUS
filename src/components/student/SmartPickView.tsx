import React, { useMemo, useState } from 'react';
import { Sparkles, Clock, Plus, Minus, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  AppState,
  BreakDurationOption,
  BudgetTier,
  FoodPrefOption,
  MenuItem,
  PriorityOption,
  SmartPickFilter,
} from '../../types';
import { getBudgetLabel, runSmartPickEngine } from '../../services/smartPickEngine';
import { FoodImage } from '../common/FoodImage';
import { VegIndicator } from '../common/VegIndicator';

interface SmartPickViewProps {
  state: AppState;
  onAddToCart: (item: MenuItem) => void;
  onUpdateQty: (menuItemId: string, delta: number) => void;
  onSaveFoodPlan: (item: MenuItem, cafeName: string, breakLabel: string) => void;
}

const BUDGET_OPTIONS: Array<{ value: BudgetTier; label: string }> = [
  { value: 'under-50', label: '₹0–₹50' },
  { value: '50-70', label: 'Above ₹50–₹70' },
  { value: '70-100', label: 'Above ₹70–₹100' },
  { value: '100-150', label: 'Above ₹100–₹150' },
];

const BREAK_OPTIONS: BreakDurationOption[] = [10, 15, 20, 30, 45];

const PREFERENCE_OPTIONS: FoodPrefOption[] = [
  'Vegetarian',
  'Non-vegetarian',
  'Snacks',
  'Full meals',
  'Beverages',
  'Anything',
];

const PRIORITY_OPTIONS: PriorityOption[] = [
  'Cheapest',
  'Fastest',
  'Best value',
  'Healthier options',
];

export const SmartPickView: React.FC<SmartPickViewProps> = ({
  state,
  onAddToCart,
  onUpdateQty,
  onSaveFoodPlan,
}) => {
  const [filter, setFilter] = useState<SmartPickFilter>({
    budget: state.profile.budgetPreference || '50-70',
    breakDuration: 15,
    preference: state.profile.dietaryPreference === 'Non-vegetarian' ? 'Non-vegetarian' : 'Vegetarian',
    priority: 'Best value',
  });
  const [plannedItemId, setPlannedItemId] = useState<string | null>(null);

  const output = useMemo(
    () => runSmartPickEngine(state.menuItems, state.cafes, filter),
    [state.menuItems, state.cafes, filter]
  );

  const getCartItem = (menuItemId: string) =>
    state.cart.find((c) => c.menuItemId === menuItemId);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="pt-2">
        <p className="text-xs font-medium text-[#FC8019]">
          SmartPick · Transparent Rules-Based Decision Engine
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] tracking-tight mt-0.5">
          Find food that fits your budget and break clock
        </h1>
        <p className="text-sm text-[#57534E] mt-1 max-w-2xl">
          Tell SmartPick how much you want to spend and how many minutes you have before your next class. Unavailable items or dishes exceeding your break window are automatically excluded.
        </p>
      </div>

      {/* 4-Parameter Input Panel */}
      <section className="bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Budget */}
          <div>
            <p className="text-xs font-bold text-[#1C1917] mb-2.5">1. Your Budget</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BUDGET_OPTIONS.map((b) => (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => setFilter({ ...filter, budget: b.value })}
                  className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                    filter.budget === b.value
                      ? 'bg-[#FC8019] text-white border-[#FC8019]'
                      : 'bg-[#FAF9F6] text-[#57534E] border-[#E8E5DF] hover:text-[#1C1917]'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Break Duration */}
          <div>
            <p className="text-xs font-bold text-[#1C1917] mb-2.5">2. Available Break Duration</p>
            <div className="grid grid-cols-5 gap-2">
              {BREAK_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setFilter({ ...filter, breakDuration: mins })}
                  className={`py-2.5 px-2 text-xs font-semibold rounded-xl border tabular-nums transition-colors whitespace-nowrap ${
                    filter.breakDuration === mins
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-[#FAF9F6] text-[#57534E] border-[#E8E5DF] hover:text-[#1C1917]'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          {/* Food Preference */}
          <div>
            <p className="text-xs font-bold text-[#1C1917] mb-2.5">3. Food Preference</p>
            <div className="flex flex-wrap gap-2">
              {PREFERENCE_OPTIONS.map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => setFilter({ ...filter, preference: pref })}
                  className={`py-2 px-3.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                    filter.preference === pref
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-[#FAF9F6] text-[#57534E] border-[#E8E5DF] hover:text-[#1C1917]'
                  }`}
                >
                  {pref}
                </button>
              ))}
            </div>
          </div>

          {/* Decision Priority */}
          <div>
            <p className="text-xs font-bold text-[#1C1917] mb-2.5">4. Decision Priority</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRIORITY_OPTIONS.map((prio) => (
                <button
                  key={prio}
                  type="button"
                  onClick={() => setFilter({ ...filter, priority: prio })}
                  className={`py-2.5 px-2.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                    filter.priority === prio
                      ? 'bg-[#FC8019] text-white border-[#FC8019]'
                      : 'bg-[#FAF9F6] text-[#57534E] border-[#E8E5DF] hover:text-[#1C1917]'
                  }`}
                >
                  {prio}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#F2EFE9] flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
          <span>
            Active rule set: <strong className="text-[#1C1917]">{getBudgetLabel(filter.budget)}</strong> ·{' '}
            <strong className="text-[#1C1917]">{filter.breakDuration}-minute break</strong> ·{' '}
            <strong className="text-[#1C1917]">{filter.preference}</strong> · Priority:{' '}
            <strong className="text-[#1C1917]">{filter.priority}</strong>
          </span>
          <span className="tabular-nums font-medium text-[#1C1917]">
            {output.allMatching.length} eligible campus items found
          </span>
        </div>
      </section>

      {/* Recommendations or Empty State */}
      {output.emptyReason ? (
        <section className="bg-white border border-[#E8E5DF] rounded-2xl p-8 text-center max-w-2xl mx-auto space-y-4">
          <AlertCircle className="w-10 h-10 text-[#FC8019] mx-auto" />
          <h2 className="text-lg font-bold text-[#1C1917]">No exact SmartPick match</h2>
          <p className="text-sm text-[#57534E] leading-relaxed">{output.emptyReason}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              onClick={() => setFilter({ ...filter, breakDuration: 30 })}
              className="px-4 py-2 text-xs font-semibold bg-[#1C1917] text-white rounded-lg"
            >
              Try 30-minute break
            </button>
            <button
              onClick={() => setFilter({ ...filter, budget: '70-100' })}
              className="px-4 py-2 text-xs font-semibold border border-[#E8E5DF] bg-[#FAF9F6] text-[#1C1917] rounded-lg"
            >
              Try Above ₹70–₹100
            </button>
            <button
              onClick={() => setFilter({ ...filter, preference: 'Anything' })}
              className="px-4 py-2 text-xs font-semibold border border-[#E8E5DF] bg-[#FAF9F6] text-[#1C1917] rounded-lg"
            >
              Set preference to Anything
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Unique Recommendation Categories */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#FC8019]" />
                <h2 className="text-xl font-bold text-[#1C1917]">
                  {output.recommendations.length === 3
                    ? 'Top 3 Unique Picks for Your Break'
                    : `Top ${output.recommendations.length} Unique ${
                        output.recommendations.length === 1 ? 'Pick' : 'Picks'
                      } for Your Break`}
                </h2>
              </div>
              <span className="text-xs text-[#57534E]">
                Prep + cafe walk time verified ≤ {filter.breakDuration} mins
              </span>
            </div>

            {output.limitedSelectionNote && (
              <div className="p-3.5 rounded-xl bg-[#FFF4EB] border border-[#FC8019]/30 text-xs text-[#1C1917]">
                {output.limitedSelectionNote}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {output.recommendations.map((rec) => {
                const inCart = getCartItem(rec.item.id);
                const isPlanned = plannedItemId === rec.item.id;
                return (
                  <article
                    key={`${rec.categoryLabel}-${rec.item.id}`}
                    className="bg-white border border-[#E8E5DF] rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="px-5 py-3 bg-[#FAF9F6] border-b border-[#E8E5DF] flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#FC8019]">
                          {rec.categoryLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          {rec.estimatedFulfilmentMinutes}m total (fits {filter.breakDuration}m)
                        </span>
                      </div>

                      <div className="aspect-[4/3] bg-[#FAF9F6]">
                        <FoodImage
                          src={rec.item.image}
                          alt={rec.item.name}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="p-5 space-y-3">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <VegIndicator isVeg={rec.item.isVeg} />
                              <h3 className="text-lg font-bold text-[#1C1917] truncate">
                                {rec.item.name}
                              </h3>
                            </div>
                            <span className="text-lg font-bold text-[#1C1917] tabular-nums shrink-0">
                              ₹{rec.item.price}
                            </span>
                          </div>
                          <p className="text-xs text-[#78716C] mt-0.5">
                            {rec.cafe.name} ({rec.cafe.campusLocation}) · {rec.item.available ? 'Available now' : 'Unavailable'}
                          </p>
                          <div className="mt-2 grid grid-cols-3 gap-2 p-2 rounded-lg bg-[#FAF9F6] border border-[#E8E5DF] text-[11px] tabular-nums">
                            <div>
                              <span className="block text-[#78716C]">Prep</span>
                              <span className="font-semibold text-[#1C1917]">{rec.prepMinutes} mins</span>
                            </div>
                            <div>
                              <span className="block text-[#78716C]">Est. Walk</span>
                              <span className="font-semibold text-[#1C1917]">{rec.travelMinutes} mins</span>
                            </div>
                            <div>
                              <span className="block text-[#78716C]">Total</span>
                              <span className="font-bold text-[#FC8019]">{rec.estimatedFulfilmentMinutes} mins</span>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-[#1C1917] bg-[#FFF4EB]/70 border border-[#FC8019]/20 rounded-xl p-3 leading-relaxed">
                          {rec.reason}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSaveFoodPlan(rec.item, rec.cafe.name, `${filter.breakDuration}m Break`);
                          setPlannedItemId(rec.item.id);
                        }}
                        className="px-3 py-2 text-xs font-medium border border-[#E8E5DF] rounded-xl text-[#57534E] hover:text-[#1C1917] inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        {isPlanned ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                            Saved Plan
                          </>
                        ) : (
                          'Save to Break'
                        )}
                      </button>

                      {inCart ? (
                        <div className="inline-flex items-center border border-[#FC8019] rounded-xl overflow-hidden">
                          <button
                            onClick={() => onUpdateQty(rec.item.id, -1)}
                            className="px-3 py-2 text-[#FC8019] hover:bg-[#FFF4EB]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold tabular-nums">
                            {inCart.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQty(rec.item.id, 1)}
                            className="px-3 py-2 text-[#FC8019] hover:bg-[#FFF4EB]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => onAddToCart(rec.item)}
                          className="flex-1 py-2.5 px-4 text-xs font-bold bg-[#FC8019] text-white rounded-xl hover:bg-[#E86F0C] transition-colors whitespace-nowrap"
                        >
                          Add to Cart
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* All Matching Options */}
          {output.allMatching.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-base font-bold text-[#1C1917]">
                All Matching Options ({output.allMatching.length})
              </h3>
              <div className="bg-white border border-[#E8E5DF] rounded-2xl divide-y divide-[#F2EFE9]">
                {output.allMatching.map(({ item, cafe, prepMinutes, travelMinutes, fulfilmentMinutes }) => {
                  const inCart = getCartItem(item.id);
                  return (
                    <div
                      key={item.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <FoodImage
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 rounded-lg shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <VegIndicator isVeg={item.isVeg} />
                            <p className="text-sm font-semibold text-[#1C1917] truncate">
                              {item.name}
                            </p>
                          </div>
                          <p className="text-xs text-[#57534E] truncate mt-0.5 tabular-nums">
                            {cafe.name} · {item.category} · Prep {prepMinutes}m + Walk {travelMinutes}m = {fulfilmentMinutes}m total
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <span className="text-sm font-bold text-[#1C1917] tabular-nums">
                          ₹{item.price}
                        </span>
                        <button
                          onClick={() => onAddToCart(item)}
                          className="px-4 py-2 text-xs font-semibold bg-[#1C1917] text-white rounded-lg hover:bg-[#FC8019] transition-colors whitespace-nowrap"
                        >
                          {inCart ? `Added (${inCart.quantity})` : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
