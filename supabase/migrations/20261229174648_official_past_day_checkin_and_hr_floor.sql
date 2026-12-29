-- Past-day Official Check-In must go through the server, same as today.
-- HR slots need 30 minutes and elevated heart rate, including screenshots.
-- Does not change wallets, settlement math, or today's official_coin_checkin signature.

create or replace function public.checkin_hr_part_ready(p_part jsonb, p_minutes numeric default 30)
returns boolean
language plpgsql
immutable
set search_path = public
as $$
declare
  v_health jsonb;
  v_duration numeric;
  v_avg numeric;
  v_min numeric;
begin
  v_health := coalesce(p_part -> 'health', '{}'::jsonb);
  if jsonb_typeof(v_health) is distinct from 'object' then
    return false;
  end if;
  v_duration := coalesce(
    nullif(v_health ->> 'durationSec', '')::numeric,
    nullif(v_health ->> 'duration_sec', '')::numeric,
    0
  );
  v_avg := coalesce(
    nullif(v_health ->> 'avgHrBpm', '')::numeric,
    nullif(v_health ->> 'avg_hr_bpm', '')::numeric,
    0
  );
  v_min := greatest(coalesce(nullif(p_minutes, 0), 30), 1);
  return v_duration >= (v_min * 60) and v_avg >= 80;
end;
$$;

create or replace function public.checkin_proofs_ready(ch public.challenges, p_parts jsonb)
returns boolean
language plpgsql
stable
set search_path = public
as $$
declare
  rec record;
  v_proofs jsonb;
  v_part jsonb;
  v_method text;
  v_needs boolean := false;
  v_required numeric;
  v_minutes numeric;
begin
  v_proofs := coalesce(ch.proofs, '[]'::jsonb);
  if jsonb_typeof(v_proofs) = 'array' and jsonb_array_length(v_proofs) > 0 then
    for rec in select elem from jsonb_array_elements(v_proofs) elem
    loop
      v_method := coalesce(rec.elem->>'method', 'photo');
      if v_method = 'honor' then
        continue;
      end if;
      v_needs := true;
      v_part := coalesce(p_parts -> coalesce(rec.elem->>'id', ''), '{}'::jsonb);
      if v_method = 'checkin' then
        if coalesce(nullif(v_part->>'text', ''), nullif(v_part->>'url', ''), '') = '' then
          return false;
        end if;
      elsif v_method = 'hr' then
        v_minutes := coalesce(nullif((rec.elem->>'minutes')::numeric, 0), nullif(ch.min_minutes, 0), 30);
        if not public.checkin_hr_part_ready(v_part, v_minutes) then
          return false;
        end if;
      elsif v_method = 'distance' then
        v_required := coalesce(
          nullif((rec.elem->>'distance_meters')::numeric, 0),
          nullif(ch.distance_meters_required, 0),
          1609.34
        );
        if public.checkin_part_distance_meters(v_part) < v_required then
          return false;
        end if;
      elsif v_method = 'location' then
        if coalesce((v_part->>'in_fence')::boolean, false) is not true then
          return false;
        end if;
      else
        if coalesce(v_part->>'url', '') = '' then
          return false;
        end if;
      end if;
    end loop;
    return true;
  end if;

  for rec in
    select coalesce(req->>'type', '') as proof_type
    from jsonb_array_elements(coalesce(ch.proof_requirements, '[]'::jsonb)) req
    where coalesce((req->>'required')::boolean, true)
  loop
    v_needs := true;
    if rec.proof_type = 'pre_selfie' and coalesce(p_parts->'pre'->>'url', p_parts->'pre_selfie'->>'url', '') = '' then
      return false;
    end if;
    if rec.proof_type = 'post_selfie' and coalesce(p_parts->'post'->>'url', p_parts->'post_selfie'->>'url', '') = '' then
      return false;
    end if;
    if rec.proof_type in ('hr_monitor', 'hr')
       and not public.checkin_hr_part_ready(
         coalesce(p_parts->'hr', p_parts->'hr_monitor', '{}'::jsonb),
         coalesce(nullif(ch.min_minutes, 0), 30)
       ) then
      return false;
    end if;
    if rec.proof_type = 'distance'
       and public.checkin_part_distance_meters(
         coalesce(p_parts->'distance', p_parts->'miles', '{}'::jsonb)
       ) < coalesce(nullif(ch.distance_meters_required, 0), 1609.34) then
      return false;
    end if;
    if rec.proof_type = 'location'
       and coalesce((coalesce(p_parts->'location', '{}'::jsonb)->>'in_fence')::boolean, false) is not true then
      return false;
    end if;
  end loop;

  return true;
end;
$$;

create or replace function public.checkin_slot_satisfied(
  ch public.challenges,
  p_parts jsonb,
  p_proof_id text
)
returns boolean
language plpgsql
stable
set search_path = public
as $$
declare
  v_id text := coalesce(btrim(p_proof_id), '');
  v_elem jsonb;
  v_part jsonb;
  v_method text;
  v_required numeric;
  v_minutes numeric;
begin
  if v_id = '' then
    return false;
  end if;

  v_part := coalesce(p_parts -> v_id, '{}'::jsonb);
  if v_part = '{}'::jsonb then
    return false;
  end if;

  select elem into v_elem
  from jsonb_array_elements(coalesce(ch.proofs, '[]'::jsonb)) elem
  where coalesce(elem->>'id', '') = v_id
  limit 1;

  v_method := coalesce(v_elem->>'method', v_part->>'method', 'photo');

  if v_method = 'honor' then
    return true;
  elsif v_method = 'checkin' then
    return coalesce(nullif(v_part->>'text', ''), nullif(v_part->>'url', ''), '') <> '';
  elsif v_method = 'hr' then
    v_minutes := coalesce(nullif((v_elem->>'minutes')::numeric, 0), nullif(ch.min_minutes, 0), 30);
    return public.checkin_hr_part_ready(v_part, v_minutes);
  elsif v_method = 'distance' then
    v_required := coalesce(
      nullif((v_elem->>'distance_meters')::numeric, 0),
      nullif(ch.distance_meters_required, 0),
      1609.34
    );
    return public.checkin_part_distance_meters(v_part) >= v_required;
  elsif v_method = 'location' then
    return coalesce((v_part->>'in_fence')::boolean, false);
  end if;

  return coalesce(v_part->>'url', '') <> '';
end;
$$;

create or replace function public.submit_official_checkin_period(
  p_challenge_id uuid,
  p_period date
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  ch public.challenges%rowtype;
  part public.challenge_participants%rowtype;
  v_uid uuid := auth.uid();
  v_today date;
  v_start date;
  v_end date;
  v_row public.challenge_checkins%rowtype;
  v_logged jsonb := '{}'::jsonb;
  v_media text[] := '{}';
  v_workout uuid;
  v_task_ids uuid[] := '{}'::uuid[];
begin
  if v_uid is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;
  if p_period is null then
    raise exception 'That day is not open.';
  end if;

  select * into ch from public.challenges where id = p_challenge_id for update;
  if not found then
    raise exception 'Challenge not found' using errcode = 'P0002';
  end if;
  if not public.is_official_coin_challenge(ch) then
    raise exception 'That day is not open.';
  end if;

  v_today := (timezone('America/Chicago', now()))::date;
  if p_period >= v_today then
    raise exception 'That day is not open.';
  end if;
  v_start := case when ch.starts_at is null then null else (timezone('America/Chicago', ch.starts_at))::date end;
  v_end := case when ch.ends_at is null then null else (timezone('America/Chicago', ch.ends_at))::date end;
  if v_start is not null and p_period < v_start then
    raise exception 'That day is not open.';
  end if;
  if v_end is not null and p_period >= v_end then
    raise exception 'That day is not open.';
  end if;

  select * into part
  from public.challenge_participants
  where challenge_id = p_challenge_id and user_id = v_uid
  for update;
  if not found then
    raise exception 'Join this challenge before you check in.';
  end if;

  perform public.checkin_assert_open(ch, part);
  v_row := public.checkin_current_row(ch, v_uid, p_period);

  if v_row.id is null then
    raise exception 'Begin check-in first.';
  end if;

  if v_row.status = 'submitted' and v_row.submitted_at is not null then
    perform public.refresh_participant_progress(p_challenge_id, v_uid);
    if v_row.workout_submission_id is not null then
      select jsonb_build_object('id', s.id) into v_logged
      from public.workout_submissions s
      where s.id = v_row.workout_submission_id;
    end if;
    return coalesce(v_logged, '{}'::jsonb) || jsonb_build_object('checkin', public.checkin_row_json(v_row.id));
  end if;

  if not public.checkin_proofs_ready(ch, v_row.proof_parts) then
    raise exception 'MISSING_PROOFS';
  end if;

  begin
    insert into public.workout_submissions (
      challenge_id,
      user_id,
      submission_date,
      checkin_slot,
      pre_selfie_url,
      post_selfie_url,
      hr_monitor_url,
      notes,
      status,
      task_ids,
      proof_parts,
      proof_kind,
      health_workout_id
    ) values (
      p_challenge_id,
      v_uid,
      p_period,
      coalesce(v_row.checkin_slot, 1),
      v_row.pre_selfie_url,
      v_row.post_selfie_url,
      v_row.hr_monitor_url,
      v_row.notes,
      'pending_review',
      v_task_ids,
      coalesce(v_row.proof_parts, '{}'::jsonb),
      case when v_row.health_workout_id is not null then 'health_workout' else 'camera' end,
      v_row.health_workout_id
    )
    returning id into v_workout;
  exception
    when unique_violation then
      select s.id into v_workout
      from public.workout_submissions s
      where s.challenge_id = p_challenge_id
        and s.user_id = v_uid
        and s.submission_date = p_period
        and s.checkin_slot = coalesce(v_row.checkin_slot, 1)
      limit 1;
  end;

  update public.challenge_checkins
  set
    status = 'submitted',
    submitted_at = coalesce(submitted_at, now()),
    workout_submission_id = coalesce(v_workout, workout_submission_id),
    updated_at = now()
  where id = v_row.id
  returning * into v_row;

  perform public.refresh_participant_progress(p_challenge_id, v_uid);

  v_media := public.checkin_proof_media_urls(ch, v_row.proof_parts, v_row);

  perform public.post_checkin_stage(
    v_uid,
    p_challenge_id,
    v_row.id,
    public.checkin_post_caption(true, v_row.notes),
    v_media,
    'complete'
  );

  if v_workout is not null then
    v_logged := jsonb_build_object('id', v_workout);
  end if;

  return coalesce(v_logged, '{}'::jsonb) || jsonb_build_object('checkin', public.checkin_row_json(v_row.id));
end;
$$;

create or replace function public.official_coin_checkin_day(
  p_challenge_id uuid,
  p_period_key date
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_src public.challenges%rowtype;
  v_dst public.challenges%rowtype;
  v_row public.challenge_checkins%rowtype;
  v_primary jsonb;
  v_mirror jsonb := null;
  v_checkin_id uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;

  select * into v_src from public.challenges where id = p_challenge_id;
  if not found then
    raise exception 'Challenge not found' using errcode = 'P0002';
  end if;
  if not public.is_official_coin_challenge(v_src) then
    raise exception 'That day is not open.';
  end if;

  v_primary := public.submit_official_checkin_period(p_challenge_id, p_period_key);

  select * into v_dst
  from public.challenges
  where official_kind = case
    when v_src.official_kind = 'coin_weekly' then 'coin_monthly'
    else 'coin_weekly'
  end;
  if not found then
    v_checkin_id := nullif(v_primary -> 'checkin' ->> 'id', '')::uuid;
    if v_checkin_id is not null then
      perform public.ensure_official_pair_live(v_checkin_id);
    end if;
    return coalesce(v_primary, '{}'::jsonb) || jsonb_build_object('mirrored', false);
  end if;

  if not exists (
    select 1 from public.challenge_participants
    where challenge_id = v_dst.id and user_id = v_uid
  ) then
    v_checkin_id := nullif(v_primary -> 'checkin' ->> 'id', '')::uuid;
    if v_checkin_id is not null then
      perform public.ensure_official_pair_live(v_checkin_id);
    end if;
    return coalesce(v_primary, '{}'::jsonb) || jsonb_build_object('mirrored', false);
  end if;

  select * into v_row
  from public.challenge_checkins
  where challenge_id = v_src.id
    and user_id = v_uid
    and period_key = p_period_key
  order by checkin_slot desc
  limit 1;
  if not found then
    return coalesce(v_primary, '{}'::jsonb) || jsonb_build_object('mirrored', false);
  end if;

  insert into public.challenge_checkins (
    user_id, challenge_id, period_key, status, started_at
  ) values (
    v_uid, v_dst.id, p_period_key, 'in_progress', coalesce(v_row.started_at, now())
  )
  on conflict (challenge_id, user_id, period_key, checkin_slot) do nothing;

  update public.challenge_checkins
  set proof_parts = coalesce(v_row.proof_parts, '{}'::jsonb),
      pre_selfie_url = v_row.pre_selfie_url,
      post_selfie_url = v_row.post_selfie_url,
      hr_monitor_url = v_row.hr_monitor_url,
      notes = coalesce(v_row.notes, notes),
      health_workout_id = v_row.health_workout_id,
      distance_meters = v_row.distance_meters,
      updated_at = now()
  where challenge_id = v_dst.id
    and user_id = v_uid
    and period_key = p_period_key
    and status is distinct from 'submitted';

  begin
    v_mirror := public.submit_official_checkin_period(v_dst.id, p_period_key);
  exception when others then
    raise log 'official coin past-day mirror skip user=% dst=% sqlstate=% sqlerrm=%',
      v_uid, v_dst.id, sqlstate, sqlerrm;
  end;

  v_checkin_id := nullif(v_primary -> 'checkin' ->> 'id', '')::uuid;
  if v_checkin_id is not null then
    perform public.ensure_official_pair_live(v_checkin_id);
  end if;

  return coalesce(v_primary, '{}'::jsonb) || jsonb_build_object(
    'mirrored', v_mirror is not null,
    'mirror', v_mirror,
    'sibling_id', v_dst.id,
    'period_key', p_period_key
  );
end;
$$;

revoke all on function public.checkin_hr_part_ready(jsonb, numeric) from public;
revoke all on function public.submit_official_checkin_period(uuid, date) from public;
revoke all on function public.official_coin_checkin_day(uuid, date) from public;
grant execute on function public.checkin_hr_part_ready(jsonb, numeric) to authenticated;
grant execute on function public.submit_official_checkin_period(uuid, date) to authenticated;
grant execute on function public.official_coin_checkin_day(uuid, date) to authenticated;
grant execute on function public.checkin_proofs_ready(public.challenges, jsonb) to authenticated;
grant execute on function public.checkin_slot_satisfied(public.challenges, jsonb, text) to authenticated;

notify pgrst, 'reload schema';
