/*
# Create Builder Channel tables (era_posts, era_reactions)

1. Plain-English summary
   AL-ASR AI has a community feed called the "Builder Channel" (Era Channel).
   Any visitor of the app can publish constructive posts (text, an image,
   an educational video link, or a weekly plan) and react to posts with an
   "Inspire" reaction. There is no sign-in in this app: every visitor gets a
   locally generated identity (a random UUID kept in the browser), so the
   community data is intentionally shared and open.

2. New Tables
   - `era_posts`
     - `id` (uuid, primary key, auto-generated)
     - `author_id` (uuid, not null) - the locally generated identity of the writer
     - `author_name` (text, not null) - display name chosen locally
     - `content` (text, not null) - post text
     - `image_url` (text, nullable) - uploaded image as a data URL (size-capped in the app)
     - `video_url` (text, nullable) - educational video link
     - `plan` (jsonb, nullable) - a weekly plan attached to the post (clonable)
     - `kind` (text, not null, default 'post') - 'post' or 'plan'
     - `created_at` (timestamptz, default now())
   - `era_reactions`
     - `id` (uuid, primary key, auto-generated)
     - `post_id` (uuid, not null) - references era_posts, cascades on delete
     - `reactor_id` (uuid, not null) - the locally generated identity of the reactor
     - `kind` (text, not null, default 'inspire')
     - `created_at` (timestamptz, default now())
     - unique on (post_id, reactor_id, kind) so one reaction per person per post

3. Security
   - RLS enabled on both tables.
   - Policies granted to `anon, authenticated` with USING/WITH CHECK (true):
     this is a no-sign-in app and the feed is intentionally public/shared
     community content. The app only shows delete/remove controls on content
     created by the local identity.
   - Grants: SELECT/INSERT/DELETE on both tables to `anon, authenticated`.

4. Notes
   - No user data is destroyed; tables are created with IF NOT EXISTS so the
     migration is safe to re-run.
*/

CREATE TABLE IF NOT EXISTS era_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL,
  author_name text NOT NULL DEFAULT 'Builder',
  content text NOT NULL,
  image_url text,
  video_url text,
  plan jsonb,
  kind text NOT NULL DEFAULT 'post',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS era_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES era_posts(id) ON DELETE CASCADE,
  reactor_id uuid NOT NULL,
  kind text NOT NULL DEFAULT 'inspire',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT era_reactions_unique UNIQUE (post_id, reactor_id, kind)
);

CREATE INDEX IF NOT EXISTS era_posts_created_idx ON era_posts (created_at DESC);
CREATE INDEX IF NOT EXISTS era_reactions_post_idx ON era_reactions (post_id);

ALTER TABLE era_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE era_reactions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON era_posts TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON era_reactions TO anon, authenticated;

DROP POLICY IF EXISTS "era_posts_public_read" ON era_posts;
CREATE POLICY "era_posts_public_read" ON era_posts
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "era_posts_public_insert" ON era_posts;
CREATE POLICY "era_posts_public_insert" ON era_posts
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "era_posts_public_delete" ON era_posts;
CREATE POLICY "era_posts_public_delete" ON era_posts
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "era_reactions_public_read" ON era_reactions;
CREATE POLICY "era_reactions_public_read" ON era_reactions
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "era_reactions_public_insert" ON era_reactions;
CREATE POLICY "era_reactions_public_insert" ON era_reactions
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "era_reactions_public_delete" ON era_reactions;
CREATE POLICY "era_reactions_public_delete" ON era_reactions
FOR DELETE TO anon, authenticated USING (true);
