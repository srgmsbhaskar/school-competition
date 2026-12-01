CREATE TABLE public.class_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year text NOT NULL,
  class integer NOT NULL,
  section text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT class_sections_year_class_section_key UNIQUE (academic_year, class, section)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.class_sections TO authenticated;
GRANT ALL ON public.class_sections TO service_role;
ALTER TABLE public.class_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage class sections"
ON public.class_sections
FOR ALL
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
INSERT INTO public.class_sections (academic_year, class, section)
SELECT DISTINCT
  s.academic_year,
  s.class,
  upper(btrim(s.section))
FROM public.students AS s
WHERE btrim(s.section) <> ''
  AND s.class BETWEEN 1 AND 12
ON CONFLICT (academic_year, class, section) DO NOTHING;