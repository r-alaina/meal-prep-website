-- Confirm all existing users who haven't confirmed their email yet
-- This fixes users who were created before auto-confirm was enabled

UPDATE auth.users
SET email_confirmed_at = NOW(),
    confirmed_at = NOW()
WHERE email_confirmed_at IS NULL;
