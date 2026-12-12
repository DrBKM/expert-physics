/*************** REPLACE the whole PRINTED COPIES section of Code.gs with this ***************/
// (from the line  /*************** PRINTED COPIES ...  down to just before  /*************** VIEW PACKS ...)

/*************** PRINTED COPIES (paid online, delivered by post) ***************/
// Content tab: printPrice = price of one printed copy (empty = not sold in print).
// Each paid order is added to the Orders tab and sent to you on Telegram with the delivery address.
const PRINT_SHIPPING = 60;           // delivery charge per order in Rs (0 = free delivery)
const PICKUP_PLACE = 'Pratyusha, #03-A, Purulia 723101';   // "collect in person" orders: no delivery charge, no address needed
const isPickup_ = p => String((p.ship || {}).mode || '').toLowerCase() === 'pickup';
// "BOOK-<courseId>" = a book row in the Courses tab (price column); anything else = a chapter in the Content tab (printPrice column)
function printItem_(key) {
  if (String(key).indexOf('BOOK-') === 0) {
    const b = rows('Courses').find(x => String(x.courseId).trim() === String(key).slice(5) && lc(x.type) === 'book' &&
                                       String(x.active).toUpperCase() !== 'FALSE');
    return b ? {id: key, title: String(b.title).trim(), printPrice: Number(b.price) || 0} : null;
  }
  return find('Content', 'id', key);
}
function shipCheck_(p) {
  const s = p.ship || {};
  if (!String(s.name || '').trim()) throw new Error(isPickup_(p) ? 'Enter your name' : 'Enter the name for delivery');
  if (!/^[6-9]\d{9}$/.test(String(s.phone || '').replace(/\D/g, '').slice(-10))) throw new Error('Enter a valid 10-digit mobile number');
  if (isPickup_(p)) return;                       // collecting in person: name and phone are enough
  if (String(s.addr || '').trim().length < 10) throw new Error('Enter the full delivery address');
  if (!String(s.city || '').trim()) throw new Error('Enter the town or district');
  if (!/^\d{6}$/.test(String(s.pin || '').trim())) throw new Error('Enter the 6-digit PIN code');
}
function saveShip_(payId, u, p, r, amount) {
  const s = p.ship || {}, pick = isPickup_(p);
  if (pick) Object.assign(s, {addr: 'COLLECT IN PERSON at ' + PICKUP_PLACE, city: '', state: '', pin: ''});
  appendObj('Orders', {orderId: 'P' + Date.now(), paymentRef: payId, time: new Date(), email: u.email,
    name: String(s.name).trim(), phone: "'" + String(s.phone).replace(/\D/g, '').slice(-10),
    address: String(s.addr).trim(), city: String(s.city).trim(), state: String(s.state || '').trim(),
    pin: "'" + String(s.pin).trim(), item: r.title, chapterId: String(r.id).slice(6),
    qty: Math.max(1, Math.min(10, Math.round(Number(s.qty) || 1))), amount: amount,
    status: pick ? 'awaiting payment (collect in person)' : 'awaiting payment', paidAt: '', shipped: '', tracking: ''});
}
function notifyPrint_(o) {
  const pick = /^COLLECT IN PERSON/.test(String(o.address));
  const addr = o.name + '\n' + o.address + '\n' + o.city + (o.state ? ', ' + o.state : '') + ' ' + String(o.pin).replace("'", '') +
               '\nPhone: ' + String(o.phone).replace("'", '');
  tg(P.getProperty('ADMIN_CHAT_ID'), '📦 PRINTED COPY ORDER (paid)\n' + o.item + '\nQty: ' + o.qty + ' · Rs ' + o.amount +
     '\nCustomer: ' + o.email + (pick ? '\n\n🏠 COLLECTS IN PERSON (no postage):\n' : '\n\nDeliver to:\n') + addr + '\n\nOrder: ' + o.orderId + ' (Orders tab)');
  const u = find('Users', 'email', o.email);
  if (u) tg(u.tgChat, '📦 Order placed: ' + o.item + ' × ' + o.qty + (pick ? '\nCollect it at ' + PICKUP_PLACE + '. We will message you when it is ready.' : '\nWe will send the courier details once it is dispatched.'));
  try {
    MailApp.sendEmail(o.email, SITE_NAME + ': printed copy order ' + o.orderId,
      'Thank you for your order.\n\n' + o.item + ' × ' + o.qty + '\nAmount paid: Rs ' + o.amount +
      (pick ? '\n\nYou chose to collect it in person at ' + PICKUP_PLACE + ' (no delivery charge). We will message you when it is ready.\n\n'
            : '\n\nDelivery address:\n' + addr + '\n\nWe will send the courier and tracking details by email or WhatsApp once it is dispatched.\n\n') + SITE_NAME);
  } catch (e) { console.error('order mail: ' + e); }
}
