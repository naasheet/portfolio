-- R2.4 cherryOS Messages: a fourth contact topic, "hiring" (the quick reply "Hiring").
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run. Safe to re-run.
-- Keep the list in step with CONTACT_TOPICS in lib/contact/validate.ts.

alter table public.contact_messages
  drop constraint if exists contact_messages_topic_check;

alter table public.contact_messages
  add constraint contact_messages_topic_check
  check (topic in ('project', 'collab', 'hi', 'hiring'));
