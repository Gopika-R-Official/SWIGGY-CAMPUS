import {
  BudgetTier,
  Cafe,
  MenuItem,
  SmartPickFilter,
  SmartPickRecommendation,
} from '../types';

export interface SmartPickMatchingEntry {
  item: MenuItem;
  cafe: Cafe;
  prepMinutes: number;
  travelMinutes: number;
  fulfilmentMinutes: number;
}

export interface SmartPickOutput {
  recommendations: SmartPickRecommendation[];
  allMatching: SmartPickMatchingEntry[];
  emptyReason: string | null;
  limitedSelectionNote: string | null;
  suggestions: string[];
}

/**
 * Mutually exclusive budget brackets:
 * - under-50: ₹0–₹50 inclusive
 * - 50-70: Above ₹50–₹70 inclusive
 * - 70-100: Above ₹70–₹100 inclusive
 * - 100-150: Above ₹100–₹150 inclusive
 */
export function matchesBudget(price: number, budget: BudgetTier): boolean {
  switch (budget) {
    case 'under-50':
      return price >= 0 && price <= 50;
    case '50-70':
      return price > 50 && price <= 70;
    case '70-100':
      return price > 70 && price <= 100;
    case '100-150':
      return price > 100 && price <= 150;
  }
}

export function getBudgetLabel(budget: BudgetTier): string {
  switch (budget) {
    case 'under-50':
      return '₹0–₹50';
    case '50-70':
      return 'Above ₹50–₹70';
    case '70-100':
      return 'Above ₹70–₹100';
    case '100-150':
      return 'Above ₹100–₹150';
  }
}

function getCafeTravelMinutes(cafe: Cafe): number {
  if (typeof cafe.estimatedWalkMinutes === 'number' && cafe.estimatedWalkMinutes > 0) {
    return cafe.estimatedWalkMinutes;
  }
  return 3;
}

/**
 * Transparent rules-based SmartPick decision engine.
 * Filters strictly by availability, mutually exclusive budget tier,
 * realistic total fulfilment time (prep + cafe travel/pickup estimate <= breakDuration),
 * and dietary/category preference, then selects up to 3 UNIQUE recommendations.
 */
export function runSmartPickEngine(
  menuItems: MenuItem[],
  cafes: Cafe[],
  filter: SmartPickFilter
): SmartPickOutput {
  const cafeMap = new Map(cafes.map((c) => [c.id, c]));

  const candidates = menuItems
    .filter((item) => item.available)
    .map((item) => {
      const cafe = cafeMap.get(item.cafeId);
      if (!cafe) return null;
      const prepMinutes = item.prepMinutes;
      const travelMinutes = getCafeTravelMinutes(cafe);
      const fulfilmentMinutes = prepMinutes + travelMinutes;
      return { item, cafe, prepMinutes, travelMinutes, fulfilmentMinutes };
    })
    .filter((entry): entry is SmartPickMatchingEntry => entry !== null);

  const matching = candidates.filter(({ item, fulfilmentMinutes }) => {
    if (!matchesBudget(item.price, filter.budget)) return false;
    if (fulfilmentMinutes > filter.breakDuration) return false;

    switch (filter.preference) {
      case 'Vegetarian':
        if (!item.isVeg) return false;
        break;
      case 'Non-vegetarian':
        if (item.isVeg) return false;
        break;
      case 'Snacks':
        if (item.category !== 'Snacks') return false;
        break;
      case 'Full meals':
        if (item.category !== 'Full meals') return false;
        break;
      case 'Beverages':
        if (item.category !== 'Beverages') return false;
        break;
      case 'Anything':
        break;
    }
    return true;
  });

  if (matching.length === 0) {
    const budgetMatchesIgnoringTime = candidates.filter(({ item }) =>
      matchesBudget(item.price, filter.budget)
    );
    let emptyReason = `No available ${filter.preference.toLowerCase()} items in ${getBudgetLabel(
      filter.budget
    )} have a total estimated preparation + walk time within your ${filter.breakDuration}-minute break.`;
    const suggestions: string[] = [];

    if (budgetMatchesIgnoringTime.length > 0) {
      emptyReason = `Items in ${getBudgetLabel(
        filter.budget
      )} require longer combined prep and walk time than your ${filter.breakDuration}-minute break allows.`;
      suggestions.push('Try extending your break window to 20 or 30 minutes');
      suggestions.push('Order ahead before your lecture ends so prep finishes by break time');
    } else {
      suggestions.push('Try switching budget range (e.g. ₹0–₹50 or Above ₹50–₹70)');
      suggestions.push('Set food preference to Anything to include quick snacks and beverages');
    }

    return {
      recommendations: [],
      allMatching: [],
      emptyReason,
      limitedSelectionNote: null,
      suggestions,
    };
  }

  const priorityWeight = (entry: SmartPickMatchingEntry) => {
    const { item, fulfilmentMinutes } = entry;
    const valueRatio = (item.fillingScore * 12) / Math.max(item.price, 20);
    const speedScore = Math.max(0, 25 - fulfilmentMinutes);
    const priceScore = Math.max(0, 160 - item.price) / 10;
    const healthScore = item.isHealthy ? 8 : 0;

    switch (filter.priority) {
      case 'Cheapest':
        return priceScore * 2.2 + speedScore * 0.5;
      case 'Fastest':
        return speedScore * 2.4 + valueRatio * 1.2;
      case 'Best value':
        return valueRatio * 3.0 + speedScore * 0.8 + item.popularityScore * 0.05;
      case 'Healthier options':
        return healthScore * 2.5 + valueRatio * 1.5 + speedScore * 0.5;
    }
  };

  const byPriority = [...matching].sort((a, b) => priorityWeight(b) - priorityWeight(a));
  const byCheapest = [...matching].sort(
    (a, b) => a.item.price - b.item.price || a.fulfilmentMinutes - b.fulfilmentMinutes
  );
  const byFastest = [...matching].sort(
    (a, b) => a.fulfilmentMinutes - b.fulfilmentMinutes || a.item.price - b.item.price
  );
  const byValue = [...matching].sort(
    (a, b) =>
      b.item.fillingScore / Math.max(b.item.price, 20) +
      (filter.priority === 'Healthier options' && b.item.isHealthy ? 0.15 : 0) -
      (a.item.fillingScore / Math.max(a.item.price, 20) +
        (filter.priority === 'Healthier options' && a.item.isHealthy ? 0.15 : 0))
  );

  const usedIds = new Set<string>();
  const recommendations: SmartPickRecommendation[] = [];

  // 1. Best Within Your Budget (strictly respects user's selected budget tier, no hardcoded ₹70)
  const budgetPick = filter.priority === 'Cheapest' ? byCheapest[0] : byPriority[0];
  usedIds.add(budgetPick.item.id);
  recommendations.push({
    categoryLabel: 'Best Within Your Budget',
    item: budgetPick.item,
    cafe: budgetPick.cafe,
    prepMinutes: budgetPick.prepMinutes,
    travelMinutes: budgetPick.travelMinutes,
    estimatedFulfilmentMinutes: budgetPick.fulfilmentMinutes,
    reason: `Fits ${getBudgetLabel(filter.budget)} at ₹${budgetPick.item.price}. Prep (${budgetPick.prepMinutes} mins) + walk to ${budgetPick.cafe.campusLocation} (${budgetPick.travelMinutes} mins) = ${budgetPick.fulfilmentMinutes} mins total inside your ${filter.breakDuration}-minute break.`,
  });

  // 2. Fastest Available (unique item only — never duplicates an already selected item)
  const fastestPick = byFastest.find((c) => !usedIds.has(c.item.id));
  if (fastestPick) {
    usedIds.add(fastestPick.item.id);
    recommendations.push({
      categoryLabel: 'Fastest Available',
      item: fastestPick.item,
      cafe: fastestPick.cafe,
      prepMinutes: fastestPick.prepMinutes,
      travelMinutes: fastestPick.travelMinutes,
      estimatedFulfilmentMinutes: fastestPick.fulfilmentMinutes,
      reason: `Fastest total turnaround at ${fastestPick.fulfilmentMinutes} mins (${fastestPick.prepMinutes} mins prep + ${fastestPick.travelMinutes} mins walk to ${fastestPick.cafe.name}), leaving ${filter.breakDuration - fastestPick.fulfilmentMinutes} mins buffer before class.`,
    });
  }

  // 3. Best Value (unique item only — never duplicates an already selected item)
  const valuePick = byValue.find((c) => !usedIds.has(c.item.id));
  if (valuePick) {
    usedIds.add(valuePick.item.id);
    recommendations.push({
      categoryLabel: 'Best Value',
      item: valuePick.item,
      cafe: valuePick.cafe,
      prepMinutes: valuePick.prepMinutes,
      travelMinutes: valuePick.travelMinutes,
      estimatedFulfilmentMinutes: valuePick.fulfilmentMinutes,
      reason: `Pairs a ${valuePick.item.fillingScore}/10 portion score at ₹${valuePick.item.price} with ${valuePick.prepMinutes} mins prep + ${valuePick.travelMinutes} mins walk = ${valuePick.fulfilmentMinutes} mins total${valuePick.item.isHealthy ? ' and lighter ingredients' : ''}.`,
    });
  }

  const limitedSelectionNote =
    recommendations.length < 3
      ? `Only ${recommendations.length} unique ${
          recommendations.length === 1 ? 'item matches' : 'items match'
        } your current filters (${getBudgetLabel(filter.budget)}, ${filter.preference}, ≤${
          filter.breakDuration
        } mins total). Showing available unique options without repeating dishes.`
      : null;

  return {
    recommendations,
    allMatching: byPriority,
    emptyReason: null,
    limitedSelectionNote,
    suggestions: [],
  };
}
