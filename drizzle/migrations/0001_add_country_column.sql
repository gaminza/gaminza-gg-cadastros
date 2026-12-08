alter table public.creator_applications add column country text;
comment on column public.creator_applications.city is 'DEPRECATED: replaced by country';