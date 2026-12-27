# FZ Price Checker

Mobile-first barcode price checker and shared batch expiry tracker for iPhone and Android.

## Shared features
- Existing Quagga2 camera scanner retained, plus manual barcode entry.
- Shared product catalogue and expiry batches through Supabase.
- Staff phones are registered to an admin-created staff name using a single-use registration code (valid for 24 hours).
- Staff can look up products and add expiry batches only.
- Admin can manage staff, disable staff, revoke a registered phone, import products and view/export expiry reports.
- Added-by staff name and server timestamp are recorded in the admin report, not shown in the staff entry form.
- Expiry date is entered from the package; quantity is entered by staff.
- Supports multiple expiry batches for the same product.

## One-time owner setup
1. In Supabase Dashboard > Authentication > Users, create the owner's email/password account and confirm the email.
2. Copy the owner's Auth user UUID.
3. Run this SQL in Supabase SQL Editor:
   `insert into public.user_roles(user_id, role) values ('OWNER-AUTH-USER-UUID', 'admin');`
4. In Supabase Authentication settings, enable Anonymous Sign-ins (used to bind staff's phone to the one-time registration code).
5. Open the Admin page and sign in with the owner email/password.
6. Export the old local product catalogue as CSV from the previous Admin page and import it in the new Admin dashboard.
7. Add staff names in Admin and share each generated one-time code with the matching staff member.

## Security
- RLS is enabled on every application table.
- Browser code contains only the Supabase publishable key.
- Supabase service-role key is used only inside the Edge Function runtime.
- Staff registration codes are stored as SHA-256 hashes and redeemed once on the server.
- Admin-only product import uses invoker permissions and RLS.
