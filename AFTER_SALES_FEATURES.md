# After-sales features

The storefront and Android source now share technical service requests, request tracking, purchased devices, warranty information, product comparison and a learning centre. The admin dashboard includes technician management, service scheduling and quotes, service reports, low-stock views and guide publishing.

## Database rollout

The SQL in `supabase/plans/after_sales_services.sql` is a proposed business schema. It has not been applied to the live database. Have the database operator review and provision the required database access and apply it in a staging environment before deploying the new clients. The plan also adds product specification and warranty fields and a service-status notification trigger. Verify compatibility with the live schema and notification delivery in staging.

Once the database is ready, populate product warranty terms, warranty months and specifications in the product editor. Add technicians and publish guides in the admin dashboard. Customers can request services from their account, product details or purchased devices.

Warranty end dates are estimates based on delivery date (or order creation date when delivery time is unavailable) and the current catalog warranty duration. Confirm actual coverage with the store. Historical warranty terms are not yet snapshotted at purchase.

## Verification

The Expo web export was built locally. The Android JavaScript bundle and admin production build also compiled successfully. Live database integration, Android builds and production deployment remain unverified.

The checkout stock check reads current availability before order creation. Simultaneous purchases can still compete for the same stock. Service records are cached for read-only viewing after a successful load, with refresh required for current status.
