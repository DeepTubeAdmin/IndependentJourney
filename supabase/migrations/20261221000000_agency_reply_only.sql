-- =============================================================================
-- Migration 44: agency profiles reply, they do not start conversations.
--
-- An agency account writes only in the name of a client profile it has posted.
-- Until now such a profile could open a conversation with any member who
-- accepted agency contact, so an agency could post one profile and use it to
-- approach many independent members.
--
-- From now on a profile posted by an agency can write to a member only when
-- that member has already written to it (a conversation exists). Members find
-- the agency's profiles in Browse and make the first move. Conversations that
-- already exist carry on as before. Nothing changes for independent members.
--
-- Also fixes a new-message email bug. Emails are limited to one per
-- conversation per hour so a quick back-and-forth does not flood an inbox, but
-- the limit was shared by both people. If someone replied within the same hour
-- as the message they were answering, the other person got no email about the
-- reply. The limit is now one per conversation per hour for each recipient.
-- Safe to run more than once.
-- =============================================================================

create or replace function public.can_message_as(p_from uuid, p_target uuid)
returns text
language plpgsql stable security definer set search_path = ''
as $$
declare me public.profiles; them public.profiles;
begin
  if auth.uid() is null then return 'sign_in'; end if;
  if not public.owns_or_manages(p_from) then return 'not_available'; end if;
  select * into me from public.profiles where id = p_from;
  select * into them from public.profiles where id = p_target;
  if me.id is null or them.id is null or me.id = them.id then return 'not_available'; end if;
  if me.role = them.role then return 'same_role'; end if;
  if not public.profile_is_live(them) then return 'not_available'; end if;
  if me.banned_at is not null or (me.suspended_until is not null and me.suspended_until > now()) then return 'account_restricted'; end if;
  if public.is_blocked_between(me.id, them.id) then return 'blocked'; end if;
  if me.managed_by is not null then
    if not me.is_complete then return 'profile_incomplete'; end if;
    if not public.agency_access(me.managed_by) then return 'agency_access_required'; end if;
    -- Reply only: the member must have opened the conversation already.
    if not exists (select 1 from public.conversations c
                    where (c.surrogate_id = me.id and c.ip_id = them.id)
                       or (c.ip_id = me.id and c.surrogate_id = them.id)) then
      return 'agency_reply_only';
    end if;
    return 'ok';
  end if;
  -- Everyone finishes their own profile before writing to anyone (migration 36).
  if not me.is_complete then return 'profile_incomplete'; end if;
  if me.role = 'intended_parent' and not public.has_active_membership(me.id) then return 'membership_required'; end if;
  return 'ok';
end $$;
revoke execute on function public.can_message_as(uuid, uuid) from public, anon;
grant execute on function public.can_message_as(uuid, uuid) to authenticated;

-- New-message email: the hourly limit is per recipient, not per conversation.
create or replace function public.tg_email_new_message() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.conversations; v_to public.profiles; v_sender public.profiles; v_locked boolean;
begin
  select * into c from public.conversations where id = new.conversation_id;
  select * into v_to from public.profiles where id = case when new.sender_id = c.surrogate_id then c.ip_id else c.surrogate_id end;
  select * into v_sender from public.profiles where id = new.sender_id;
  v_locked := not public.member_access(v_to.id);
  perform public.enqueue_email(
    coalesce(v_to.managed_by, v_to.id),
    case when v_locked then 'locked_message' else 'new_message' end,
    jsonb_build_object('conversation_id', c.id, 'sender_id', v_sender.id, 'sender_name', v_sender.display_name, 'sender_state', v_sender.state,
                       'sender_verified', v_sender.is_verified,
                       'sender_agency', public.profile_agency_name(v_sender),
                       'for_name', case when v_to.managed_by is not null then v_to.display_name end,
                       'preview', case when v_locked then null else left(new.body, 140) end),
    'msg:' || c.id || ':' || v_to.id || ':' || to_char(now(), 'YYYY-MM-DD-HH24'));
  return new;
end $$;
