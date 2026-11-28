-- Apply in Supabase before collecting the new experiment online.
-- Existing rows and the INSERT-only access model are preserved.
-- This file has NOT been applied automatically.
alter policy "public may submit study response" on public.study_submissions
to anon, authenticated with check (
  length(participant_id) between 1 and 100
  and length(session_id) between 1 and 100
  and survey_version in ('1.1', '2.0-JP', '3.0-JP-Taito', '3.1-JP-Taito-Flex', '4.1-EN-Sequential12')
  and jsonb_typeof(delivery_information) = 'object'
  and jsonb_typeof(survey_responses) = 'object'
  and jsonb_typeof(event_log) = 'array'
);
