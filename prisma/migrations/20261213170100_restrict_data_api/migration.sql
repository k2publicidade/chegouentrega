-- Supabase Auth establishes identity. Only server-side Prisma accesses app tables.
-- Limit the change to application tables and the two public Data API roles.
DO $$
DECLARE
  api_role text;
BEGIN
  FOR api_role IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated')
  LOOP
    EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE
      public.condominiums, public.administrators, public.apartments, public.resident_stats,
      public.residents, public.deliveries, public.delivery_history, public.condominium_settings,
      public.master_admins, public.subscription_plans, public.subscriptions, public.usage_history,
      public.invoices, public.audit_logs, public.notifications, public.webhook_events
      FROM %I', api_role);
  END LOOP;
END $$;
