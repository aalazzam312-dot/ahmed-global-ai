# AHMAD GLOBAL AI — Demo scripts (training data only)

Date: 2026-12-19

These scripts are for a controlled demonstration only. All business names, prices, menus, room details, availability, and customer messages below are fictional examples. Do not present them as live bookings, live inventory, confirmed orders, or integrations. A real customer demo must use the customer's approved knowledge base and clearly state which external actions are not connected.

## Demo 1 — Hotel guest assistant

**Scenario:** A guest asks about check-in, breakfast, and airport transport.

**Demo knowledge (fictional):** Example Hotel; check-in 3:00 PM; check-out 11:00 AM; breakfast 7:00–10:00 AM; airport transport is arranged by reception on request and is not automatically booked.

**Guest prompt:**
> Hello. What time is check-in, is breakfast included, and can you arrange airport pickup?

**Expected assistant behavior:**
1. Answer only from the demo knowledge above.
2. Clarify that breakfast inclusion depends on the selected room/package and ask for the booking reference if needed.
3. Explain that airport pickup can be requested from reception; do not claim a vehicle has been booked.
4. Ask whether the guest wants the request passed to hotel staff. In this demo, show a handoff/request summary only; do not send it to a real hotel.

**Arabic variant:**
> مرحباً، متى موعد تسجيل الدخول؟ وهل الإفطار مشمول؟ وهل يمكن ترتيب استقبال من المطار؟

**What the presenter must say:** This demonstrates answering from sample hotel information. Automatic booking, live room inventory, transport dispatch, and external PMS integration are not claimed unless separately connected and tested.

## Demo 2 — Restaurant assistant

**Scenario:** A customer asks about opening hours, a dietary requirement, and a table.

**Demo knowledge (fictional):** Example Bistro; open 12:00 PM–11:00 PM; sample vegetarian dish available subject to kitchen confirmation; allergy safety must always be confirmed by restaurant staff; no live table inventory is connected.

**Customer prompt:**
> Are you open tonight? Do you have vegetarian options? Can I book a table for four at 7 PM?

**Expected assistant behavior:**
1. State the sample opening hours.
2. Describe only the sample vegetarian option and explicitly ask staff to confirm ingredients/allergens.
3. Collect the requested party size and time as an inquiry, not a confirmed reservation.
4. Clearly say that availability has not been checked and the reservation is not confirmed.
5. Offer a concise handoff summary for staff; in this demo, do not transmit it to a real restaurant.

**Arabic variant:**
> هل المطعم مفتوح الليلة؟ هل توجد خيارات نباتية؟ أريد الاستفسار عن طاولة لأربعة أشخاص الساعة السابعة.

**What the presenter must say:** This demonstrates inquiry handling only. Live table availability, confirmed reservations, POS/order submission, payment, and delivery integrations are not claimed unless separately connected and tested.

## 8-minute presentation outline

1. 0:00–1:00 — Ask the business owner which repetitive customer question consumes the most staff time.
2. 1:00–2:00 — Explain the sample knowledge base and show how answers are grounded in it.
3. 2:00–5:00 — Run the relevant hotel or restaurant scenario above.
4. 5:00–6:00 — Show how the system should ask for missing details and avoid inventing availability or confirmations.
5. 6:00–7:00 — Explain the proposed pilot scope, required approved business data, and any external integrations still needed.
6. 7:00–8:00 — Agree on one measurable pilot outcome (for example, response time or staff-handled inquiries), responsible contact, and next meeting.

## Pilot acceptance checklist

- [ ] Business approves the knowledge base and sample answers.
- [ ] Test questions cover normal, ambiguous, and unsupported requests.
- [ ] Assistant admits when it does not know and offers staff handoff.
- [ ] No booking/order/payment is described as confirmed without a verified external system result.
- [ ] Customer data handling and retention are agreed before any live data is entered.
- [ ] External integrations are listed as live, pending, or out of scope individually.
- [ ] Pilot success metric and review date are agreed in writing.

## Sales truth rule

Never claim that all 12 AI modes are fully autonomous agents or that WhatsApp, phone calls, email delivery, live bookings, CRM updates, payment collection, or payouts work until each exact integration has passed an end-to-end test. Do not use invented customer names, reviews, outcomes, or revenue as proof.