create schema atlas_visit_private;
revoke all on schema atlas_visit_private from public,anon,authenticated;
grant usage on schema atlas_visit_private to service_role;
-- Aggregate-only public website statistics. No identity, raw IP, path, account or individual events are retained.
create table atlas_visit_private.site_visit_daily (
 day date primary key,
 views bigint not null default 0 check (views >= 0),
 occupied integer not null default 0 check (occupied between 0 and 65536),
 buckets bit(65536) not null default repeat('0',65536)::bit(65536),
 minute_at timestamptz not null default date_trunc('minute',clock_timestamp()),
 minute_count integer not null default 0 check(minute_count between 0 and 1200)
);
alter table atlas_visit_private.site_visit_daily enable row level security;
revoke all on atlas_visit_private.site_visit_daily from public,anon,authenticated,service_role;
grant select,insert,update on atlas_visit_private.site_visit_daily to service_role;
insert into atlas_visit_private.site_visit_daily(day) values((clock_timestamp() at time zone 'Europe/Warsaw')::date);
-- Internal SQL implemented in the private schema; service-facing RPC exposes only totals.
create function atlas_visit_private.site_visit_totals()
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object(
   'views',coalesce(sum(views),0)::bigint,
   'uniqueVisits',coalesce(sum(least(views,round(-65536::numeric*ln(greatest(1-occupied::numeric/65536,1::numeric/65536))))),0)::bigint,
   'since',min(day)::text
 ) from atlas_visit_private.site_visit_daily
$$;
revoke all on function atlas_visit_private.site_visit_totals() from public,anon,authenticated,service_role;
grant execute on function atlas_visit_private.site_visit_totals() to service_role;
create policy visit_service_only on atlas_visit_private.site_visit_daily for all to service_role using (true) with check (true);
create function public.atlas_site_visit_stats()
returns jsonb language sql stable security invoker set search_path='' as $$
 select atlas_visit_private.site_visit_totals()
$$;
revoke all on function public.atlas_site_visit_stats() from public,anon,authenticated,service_role;
grant execute on function public.atlas_site_visit_stats() to service_role;
create function public.atlas_site_visit_record(p_day date,p_bucket integer)
returns jsonb language plpgsql volatile security invoker set search_path='' as $$
declare today date := (clock_timestamp() at time zone 'Europe/Warsaw')::date;
  current_minute timestamptz := date_trunc('minute',clock_timestamp());
  changed integer;
begin
  if p_day is null or p_day<>today or p_bucket is null or p_bucket<0 or p_bucket>=65536 then
    raise exception 'invalid_visit' using errcode='22023';
  end if;
  insert into atlas_visit_private.site_visit_daily(day) values(today) on conflict(day) do nothing;
  update atlas_visit_private.site_visit_daily d
  set views=d.views+1,
      occupied=d.occupied+case when get_bit(d.buckets,p_bucket)=0 then 1 else 0 end,
      buckets=set_bit(d.buckets,p_bucket,1),
      minute_count=case when d.minute_at=current_minute then d.minute_count+1 else 1 end,
      minute_at=current_minute
  where d.day=today and (d.minute_at<>current_minute or d.minute_count<1200);
  get diagnostics changed=row_count;
  if changed=0 then raise exception 'visit_limit' using errcode='P0001'; end if;
  return atlas_visit_private.site_visit_totals();
end
$$;
revoke all on function public.atlas_site_visit_record(date,integer) from public,anon,authenticated,service_role;
grant execute on function public.atlas_site_visit_record(date,integer) to service_role;
