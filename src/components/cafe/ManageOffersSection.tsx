import React, { useMemo, useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { CollectiveOffer, FoodCategory, MenuItem, OfferFundingType } from '../../types';

interface ManageOffersSectionProps {
  cafeId: string;
  cafeName: string;
  menuItems: MenuItem[];
  offers: CollectiveOffer[];
  onCreateOffer: (offer: Omit<CollectiveOffer, 'id'>) => void;
  onToggleOfferActive: (offerId: string) => void;
}

export const ManageOffersSection: React.FC<ManageOffersSectionProps> = ({
  cafeId,
  cafeName,
  menuItems,
  offers,
  onCreateOffer,
  onToggleOfferActive,
}) => {
  const cafeOffers = offers.filter((o) => o.cafeId === cafeId);
  const cafeMenuItems = useMemo(
    () => menuItems.filter((m) => m.cafeId === cafeId),
    [menuItems, cafeId]
  );

  const [title, setTitle] = useState(`${cafeName} Break Collective`);
  const [eligibilityType, setEligibilityType] = useState<'item' | 'category'>('item');
  const [selectedItemId, setSelectedItemId] = useState<string>(
    () => cafeMenuItems[0]?.id || ''
  );
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>('Snacks');
  const [minOrderValue, setMinOrderValue] = useState(0);
  const [originalPrice, setOriginalPrice] = useState(cafeMenuItems[0]?.price || 60);
  const [rewardAmount, setRewardAmount] = useState(10);
  const [thresholdOrders, setThresholdOrders] = useState(10);
  const [durationHours, setDurationHours] = useState(3);
  const [maxDiscountBudget, setMaxDiscountBudget] = useState(1200);
  const [fundingModel, setFundingModel] = useState<OfferFundingType>('Merchant-funded');

  const activeSelectedItem =
    cafeMenuItems.find((m) => m.id === selectedItemId) || cafeMenuItems[0];
  const itemOrCategoryLabel =
    eligibilityType === 'item' && activeSelectedItem
      ? activeSelectedItem.name
      : `${selectedCategory} category`;

  const offerPrice = Math.max(10, originalPrice - rewardAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateOffer({
      cafeId,
      title: title.trim(),
      itemOrCategory: itemOrCategoryLabel,
      eligibleMenuItemIds:
        eligibilityType === 'item' && activeSelectedItem ? [activeSelectedItem.id] : undefined,
      eligibleCategories:
        eligibilityType === 'category' ? [selectedCategory] : undefined,
      minOrderValue: minOrderValue > 0 ? minOrderValue : undefined,
      originalPrice,
      offerPrice,
      rewardAmount,
      thresholdOrders,
      currentOrders: 0,
      eligibleParticipants: [],
      rewardedStudentIds: [],
      expiresAtLabel: `Next ${durationHours} hrs (Demo)`,
      expiryHoursLeft: durationHours,
      active: true,
      completed: false,
      maxDiscountBudget,
      fundingModel,
      terms: `Order ${itemOrCategoryLabel}${
        minOrderValue > 0 ? ` (min ₹${minOrderValue})` : ''
      } from ${cafeName}. Individual orders proceed immediately without waiting. Once ${thresholdOrders} eligible orders are reached, all eligible participants receive a ₹${rewardAmount} simulated reward credit (one per student ID).`,
      fallbackTerms: `If ${thresholdOrders} eligible orders are not reached before window expiry, no collective reward is issued and standard prices apply.`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#1C1917]">
          Manage Campus Collective Offers — {cafeName}
        </h2>
        <p className="text-xs text-[#57534E]">
          Simulated demo offer builder. Only orders matching the chosen eligible item or category count toward the threshold.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Offer Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-[#1C1917]">Create Collective Offer (Demo)</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Offer Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Eligibility Rule Type
              </label>
              <select
                value={eligibilityType}
                onChange={(e) => setEligibilityType(e.target.value as 'item' | 'category')}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
              >
                <option value="item">Specific Menu Item</option>
                <option value="category">Menu Category</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                {eligibilityType === 'item' ? 'Eligible Menu Item' : 'Eligible Category'}
              </label>
              {eligibilityType === 'item' ? (
                <select
                  value={activeSelectedItem?.id || ''}
                  onChange={(e) => {
                    setSelectedItemId(e.target.value);
                    const picked = cafeMenuItems.find((m) => m.id === e.target.value);
                    if (picked) setOriginalPrice(picked.price);
                  }}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                >
                  {cafeMenuItems.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (₹{m.price})
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as FoodCategory)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                >
                  <option value="Snacks">Snacks</option>
                  <option value="Full meals">Full meals</option>
                  <option value="Beverages">Beverages</option>
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Reward Funding Model (Demo)
              </label>
              <select
                value={fundingModel}
                onChange={(e) => setFundingModel(e.target.value as OfferFundingType)}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
              >
                <option value="Merchant-funded">Merchant-funded</option>
                <option value="Co-funded">Co-funded (Cafe + Platform)</option>
                <option value="Promotional incentive">Promotional incentive</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Min Eligible Spend (₹, 0 = none)
              </label>
              <input
                type="number"
                min={0}
                max={200}
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Base Price (₹)
              </label>
              <input
                type="number"
                min={20}
                max={200}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Reward Credit (₹)
              </label>
              <input
                type="number"
                min={5}
                max={50}
                value={rewardAmount}
                onChange={(e) => setRewardAmount(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Participation Threshold (Orders)
              </label>
              <input
                type="number"
                min={3}
                max={50}
                value={thresholdOrders}
                onChange={(e) => setThresholdOrders(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Duration (Hours) &amp; Max Budget (₹)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                />
                <input
                  type="number"
                  min={200}
                  step={100}
                  value={maxDiscountBudget}
                  onChange={(e) => setMaxDiscountBudget(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs bg-[#FAF9F6] border border-[#E8E5DF] rounded-lg"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-bold bg-[#FC8019] text-white rounded-xl hover:bg-[#E86F0C] inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Launch Collective Offer (Demo)
          </button>
        </form>

        {/* Live Student Preview */}
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-bold text-[#78716C]">LIVE STUDENT PREVIEW (SIMULATED)</p>
          <div className="bg-white border border-[#E8E5DF] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#FC8019]">
                SIMULATED COLLECTIVE · {cafeName}
              </span>
              <span className="text-[#78716C]">Next {durationHours} hrs</span>
            </div>
            <div>
              <h4 className="text-base font-bold text-[#1C1917]">{title}</h4>
              <p className="text-xs text-[#57534E] mt-1">
                Eligible: {itemOrCategoryLabel}
                {minOrderValue > 0 ? ` (min ₹${minOrderValue})` : ''} · Unlock ₹{rewardAmount} credit at {thresholdOrders} orders
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                  <Users className="w-3.5 h-3.5 text-[#FC8019]" />
                  0 / {thresholdOrders} eligible orders
                </span>
                <span className="text-[#78716C] tabular-nums">
                  ₹{originalPrice} → ₹{offerPrice}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#FAF9F6] border border-[#E8E5DF]" />
            </div>
            <p className="text-[11px] text-[#78716C] pt-2 border-t border-[#F2EFE9]">
              Funding: {fundingModel} · Max discount cap: ₹{maxDiscountBudget} (Demo)
            </p>
          </div>
        </div>
      </div>

      {/* Existing Offers */}
      <div className="bg-white border border-[#E8E5DF] rounded-2xl p-6 space-y-3">
        <h3 className="text-base font-bold text-[#1C1917]">
          Offers for {cafeName} ({cafeOffers.length})
        </h3>
        {cafeOffers.length === 0 ? (
          <p className="text-xs text-[#78716C]">No offers created for this cafe yet.</p>
        ) : (
          <div className="divide-y divide-[#F2EFE9]">
            {cafeOffers.map((offer) => (
              <div
                key={offer.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#1C1917]">{offer.title}</p>
                  <p className="text-xs text-[#57534E] tabular-nums">
                    Eligible: {offer.itemOrCategory} · {offer.currentOrders}/{offer.thresholdOrders} eligible orders · ₹{offer.rewardAmount} reward · {offer.fundingModel} · Cap ₹{offer.maxDiscountBudget}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs font-semibold ${
                      offer.completed
                        ? 'text-[#15803D]'
                        : offer.active
                        ? 'text-[#FC8019]'
                        : 'text-[#78716C]'
                    }`}
                  >
                    {offer.completed ? 'Goal Unlocked' : offer.active ? 'Active' : 'Paused'}
                  </span>
                  {!offer.completed && (
                    <button
                      onClick={() => onToggleOfferActive(offer.id)}
                      className="px-3 py-1.5 text-xs font-semibold border border-[#E8E5DF] rounded-lg hover:border-[#1C1917]"
                    >
                      {offer.active ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
