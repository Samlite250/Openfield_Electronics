-- Business data for after-sales services. Review and apply with the database deployment process.
create table if not exists public.technicians (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  specialty text not null,
  availability text not null default 'Available',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  order_id uuid references public.orders(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  device_name text not null,
  service_type text not null check (service_type in ('Installation','Configuration','Repair','Maintenance','Training','Warranty claim')),
  description text not null,
  preferred_date date,
  status text not null default 'Submitted' check (status in ('Submitted','Assigned','Scheduled','In progress','Completed','Cancelled')),
  technician_id uuid references public.technicians(id) on delete set null,
  quote_amount numeric(12,2) check (quote_amount >= 0),
  appointment_date date,
  staff_notes text,
  rating integer check (rating between 1 and 5),
  feedback text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists service_requests_user_created on public.service_requests(user_id, created_at desc);
create index if not exists service_requests_status on public.service_requests(status);

-- Catalog details and learning resources.
alter table public.products add column if not exists warranty text;
alter table public.products add column if not exists warranty_months integer check (warranty_months >= 0);
alter table public.products add column if not exists specifications jsonb not null default '{}'::jsonb;
create table if not exists public.learning_guides (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  steps text[] not null default '{}',
  video_url text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

-- Notify customers when a service moves to a new status.
create or replace function public.notify_service_status_change()
returns trigger language plpgsql as $$
begin
  if new.status is distinct from old.status then
    insert into public.notifications(user_id, title, body, type, metadata)
    values (new.user_id, 'Service request updated',
      new.service_type || ' for ' || new.device_name || ' is now ' || new.status || '.',
      'general', jsonb_build_object('service_request_id', new.id));
  end if;
  return new;
end;
$$;
drop trigger if exists service_status_notification on public.service_requests;
create trigger service_status_notification after update of status on public.service_requests
for each row execute function public.notify_service_status_change();
