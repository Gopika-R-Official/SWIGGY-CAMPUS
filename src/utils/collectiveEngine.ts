import { CollectiveOffer, MenuItem } from '../types';

export interface OrderEligibilityItem {
  menuItemId: string;
  price: number;
  quantity: number;
}

/**
 * Determines whether an order strictly satisfies a Campus Collective offer's
 * cafe, active status, item/category match, and minimum spend conditions.
 */
export function isOrderEligibleForOffer(
  offer: CollectiveOffer,
  cafeId: string,
  items: OrderEligibilityItem[],
  menuItems: MenuItem[]
): boolean {
  if (!offer.active || offer.completed) return false;
  if (offer.cafeId !== cafeId) return false;
  if (items.length === 0) return false;

  const menuMap = new Map(menuItems.map((m) => [m.id, m]));

  let eligibleSubtotal = 0;
  let hasEligibleProduct = false;

  for (const orderItem of items) {
    const menuItem = menuMap.get(orderItem.menuItemId);
    if (!menuItem || menuItem.cafeId !== offer.cafeId) continue;

    let itemMatches = false;
    if (offer.eligibleMenuItemIds && offer.eligibleMenuItemIds.length > 0) {
      itemMatches = offer.eligibleMenuItemIds.includes(menuItem.id);
    } else if (offer.eligibleCategories && offer.eligibleCategories.length > 0) {
      itemMatches = offer.eligibleCategories.includes(menuItem.category);
    } else {
      // Structured fallback matching item name or category substring
      const target = offer.itemOrCategory.toLowerCase();
      itemMatches =
        target.includes(menuItem.name.toLowerCase()) ||
        target.includes(menuItem.category.toLowerCase());
    }

    if (itemMatches) {
      hasEligibleProduct = true;
      eligibleSubtotal += orderItem.price * orderItem.quantity;
    }
  }

  if (!hasEligibleProduct) return false;
  if (offer.minOrderValue && eligibleSubtotal < offer.minOrderValue) {
    return false;
  }

  return true;
}

export function findMatchingEligibleOffer(
  offers: CollectiveOffer[],
  cafeId: string,
  items: OrderEligibilityItem[],
  menuItems: MenuItem[]
): CollectiveOffer | undefined {
  return offers.find((offer) =>
    isOrderEligibleForOffer(offer, cafeId, items, menuItems)
  );
}
