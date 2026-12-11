/**
 * Strangler seam: Fiyat ve kupon mantığı HTTP handler'ından ayrıldı.
 * Tüm hesaplar kuruş (integer cents) üzerinden yapılarak floating-point drift engellenir.
 */
const COUPONS = {
  SAVE20: { type: 'percent', value: 20 },
  FLAT50: { type: 'flat', value: 50 },
};

function toCents(amount) {
  return Math.round(Number(amount) * 100);
}

function fromCents(cents) {
  return Number((cents / 100).toFixed(2));
}

export function calculateCheckout(items, couponCode) {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, code: 'EMPTY_CART' };
  }

  let subtotalCents = 0;
  for (const item of items) {
    const price = Number(item?.price);
    const qty = item?.qty === undefined ? 1 : Number(item.qty);
    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(qty) || qty <= 0) {
      return { ok: false, code: 'INVALID_ITEM' };
    }
    subtotalCents += toCents(price) * qty;
  }

  let discountCents = 0;
  const coupon = couponCode ? COUPONS[String(couponCode)] : null;
  if (coupon) {
    if (coupon.type === 'percent') {
      discountCents = Math.round((subtotalCents * coupon.value) / 100);
    } else {
      discountCents = toCents(coupon.value);
    }
  }

  // İndirim sepet tutarını aşamaz -> negatif total engellenir
  const appliedDiscountCents = Math.min(discountCents, subtotalCents);
  const totalCents = subtotalCents - appliedDiscountCents;

  return {
    ok: true,
    subtotal: fromCents(subtotalCents),
    discount: fromCents(appliedDiscountCents),
    total: fromCents(totalCents),
  };
}
