-- Migration: contact phone number for businesses (shown on the public
-- booking page so customers can call or WhatsApp the business directly).

alter table public.businesses add column if not exists phone text;
