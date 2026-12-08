CREATE TABLE public.creator_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  whatsapp text NOT NULL,
  email text,
  city text,
  makes_videos boolean NOT NULL DEFAULT false,
  makes_lives boolean NOT NULL DEFAULT false,
  platforms text[] NOT NULL DEFAULT '{}',
  channel_links text,
  followers text,
  games_played text,
  about text
);
GRANT INSERT ON public.creator_applications TO anon, authenticated;
GRANT ALL ON public.creator_applications TO service_role;
ALTER TABLE public.creator_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can apply" ON public.creator_applications FOR INSERT TO anon, authenticated
WITH CHECK (char_length(name) BETWEEN 1 AND 100 AND char_length(whatsapp) BETWEEN 8 AND 30);