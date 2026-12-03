ALTER TABLE public.students DROP CONSTRAINT students_class_check;
ALTER TABLE public.students ADD CONSTRAINT students_class_check CHECK ((class BETWEEN 1 AND 12) OR class IN (-3, -2, -1));
ALTER TABLE public.class_sections ADD CONSTRAINT class_sections_class_check CHECK ((class BETWEEN 1 AND 12) OR class IN (-3, -2, -1));