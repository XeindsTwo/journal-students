ALTER TABLE marks ADD COLUMN IF NOT EXISTS passed boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION enforce_credit_result() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE entry_type text;
BEGIN
 SELECT assessment_type INTO entry_type FROM lessons WHERE id=NEW.lesson_id;
 IF NEW.passed AND entry_type<>'credit' AND (TG_OP='INSERT' OR NOT OLD.passed) THEN
  RAISE EXCEPTION 'Зачёт доступен только для зачётной практической' USING ERRCODE='23514';
 END IF;
 IF entry_type='credit' AND cardinality(NEW.grades)>0 THEN
  IF TG_OP='INSERT' THEN RAISE EXCEPTION 'Для зачёта используйте галочку' USING ERRCODE='23514';
  ELSIF NEW.grades IS DISTINCT FROM OLD.grades OR NEW.grade IS DISTINCT FROM OLD.grade THEN
   RAISE EXCEPTION 'Для зачёта используйте галочку' USING ERRCODE='23514';
  END IF;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS enforce_credit_result_trigger ON marks;
CREATE TRIGGER enforce_credit_result_trigger BEFORE INSERT OR UPDATE ON marks FOR EACH ROW EXECUTE FUNCTION enforce_credit_result();
