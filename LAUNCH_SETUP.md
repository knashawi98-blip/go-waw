# GO WaW launch setup

The public storefront can run in local demo mode without a backend. Live accounts, restaurant listings, and orders are enabled only after a Supabase project has been configured.

## 1. Create the online backend

1. Create a Supabase project and keep its database password private.
2. In the Supabase SQL Editor, run `supabase/migrations/20261210000100_marketplace.sql`.
3. In **Project Settings → API**, copy the project URL and the **publishable** (or legacy anon) key into `supabase-config.js`:

   ```js
   window.GOWAW_SUPABASE_CONFIG = {
     url: "https://YOUR_PROJECT_REF.supabase.co",
     publishableKey: "YOUR_PUBLIC_PUBLISHABLE_KEY",
     authRedirectUrl: "https://YOUR_PUBLIC_SITE_URL/"
   };
   ```

   The auth redirect should be the public HTTPS website URL and must also be allowed in Supabase Auth URL settings. This lets password recovery opened from the iOS app return to the website. The publishable key is intentionally public. Never put the `service_role` key in this file, in the website, or in the iOS app.

4. Configure Supabase Auth email confirmation, SMTP, password policy, and allowed website redirect URLs for the final HTTPS domain.
5. Link the Supabase CLI to the project, deploy the account-deletion function, and set its server-only service key:

   ```sh
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase functions deploy delete-account
   npx supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY
   ```

   Supabase supplies `SUPABASE_URL` and `SUPABASE_ANON_KEY` to Edge Functions. Do not copy the service-role value into a client file.
6. Create the first GO WaW administrator after registering its account, by running in the SQL Editor:

   ```sql
   insert into public.app_admins (user_id)
   select id from auth.users where email = 'YOUR_ADMIN_EMAIL'
   on conflict (user_id) do nothing;
   ```

   The administrator can then approve or reject restaurant applications in the app.

## 2. Run and build

```sh
npm ci
npm test
npm run build
npm run cap:sync
```

`npm run build` makes the static website in `dist/`. `npm run cap:sync` also synchronizes it into the iOS project. The GitHub Pages workflow builds `dist/` before deployment.
On a Mac with Xcode installed, open the generated project with `npm run ios:open`, choose an iOS simulator or device, and build/sign it there.

## 3. App Store work that needs the operator

- Enable GitHub Pages for the public repository, using **GitHub Actions** as the source, then add that HTTPS address to Supabase Auth's allowed URLs.
- Enroll in Apple's Developer Program, provide the legal developer identity and App Store Connect account, and build/sign/archive the iOS project in Xcode on a Mac.
- Supply a real support address, legal business/operator name, privacy policy, terms, customer service process, delivery coverage, and verified restaurant data.
- Review current Syrian availability, regional/legal requirements, App Store account eligibility, and device testing before accepting real customer details or orders.
- Enter truthful App Privacy answers in App Store Connect. Customers are asked for account details and delivery contact/address information; data is used for order fulfillment.

The checkout is cash-on-delivery only. Restaurants deliver their own orders and update the order status in the partner dashboard. No card payment is collected. Restaurant applications stay pending until a GO WaW administrator approves them.
