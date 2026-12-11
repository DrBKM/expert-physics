/*************** OFFERS (paste at the very END of Code.gs) ***************/
// Shows coupons on the website as an "Offer" strip under the menu, with Copy / Use now / Share buttons.
// In the Coupons tab add two column headings in row 1 (anywhere to the right):
//   show   TRUE = show this coupon on the website (blank/FALSE = private code, only people you give it to can use it)
//   note   short text shown with the offer, e.g. "printed copies of PHYSICS, CONNECTED"
// Expired, switched-off (active = FALSE) and fully used coupons are hidden automatically.
handlers.offers = function () {
  const now = Date.now();
  const paid = rows('Payments').filter(x => String(x.status).indexOf('approved') === 0);
  const items = rows('Coupons').filter(c => c.code && String(c.active).toUpperCase() !== 'FALSE' && String(c.show).toUpperCase() === 'TRUE')
    .filter(c => { if (!c.expires) return true; const e = new Date(c.expires).getTime() + 864e5 - 1; return isNaN(e) || e >= now; })
    .filter(c => { const m = Number(c.maxUses) || 0; return !m || paid.filter(x => lc(x.coupon) === lc(c.code)).length < m; })
    .map(c => {
      const type = String(c.type || 'percent').trim().toLowerCase(), flat = type === 'flat' || type === 'rs' || type === 'amount';
      let v = Number(c.value) || 0; if (!flat && v > 0 && v <= 1) v = v * 100;      // "10%" typed in the sheet is stored as 0.1
      const cap = Number(c.maxDiscount) || 0;
      return {code: String(c.code).trim(), label: flat ? '₹' + v + ' off' : Math.round(v) + '% off' + (cap ? ' (up to ₹' + cap + ')' : ''),
        note: String(c.note || ''), for: String(c.appliesTo || 'ALL'), min: Number(c.minAmount) || 0,
        until: c.expires && !isNaN(new Date(c.expires)) ? Utilities.formatDate(new Date(c.expires), 'Asia/Kolkata', 'd MMM yyyy') : ''};
    });
  return {ok: true, items: items};
};
