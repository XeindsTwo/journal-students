CREATE OR REPLACE FUNCTION enforce_test_mark() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE entry_kind text;
BEGIN
 SELECT kind INTO entry_kind FROM lessons WHERE id=NEW.lesson_id;
 IF NEW.overdue AND entry_kind<>'practice' THEN RAISE EXCEPTION 'Отметка срока доступна только для практической' USING ERRCODE='23514'; END IF;
 IF entry_kind IN ('test','practice') THEN
  IF cardinality(NEW.grades)>1 AND NOT (cardinality(NEW.grades)=2 AND NEW.grades[1]=2 AND NEW.grades[2] BETWEEN 3 AND 5 AND NEW.grade IS NOT DISTINCT FROM NEW.grades[2]) THEN RAISE EXCEPTION 'Вторая оценка допустима только для исправления двойки' USING ERRCODE='23514'; END IF;
  IF NEW.attendance NOT IN ('unknown','absent') THEN RAISE EXCEPTION 'Для этой работы разрешена только отметка Н' USING ERRCODE='23514'; END IF;
 ELSIF entry_kind='independent' THEN
  IF cardinality(NEW.grades)>2 THEN RAISE EXCEPTION 'В самостоятельной разрешены две оценки' USING ERRCODE='23514'; END IF;
  IF NEW.attendance NOT IN ('unknown','present','absent') THEN RAISE EXCEPTION 'Для самостоятельной доступны только отметки Был и Не был' USING ERRCODE='23514'; END IF;
 END IF;
 RETURN NEW;
END $$;
