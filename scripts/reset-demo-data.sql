-- Очистка данных
DELETE FROM grades;
DELETE FROM group_subjects;
DELETE FROM specialty_subjects WHERE id > 0;
DELETE FROM users WHERE "roleId" = 4;
DELETE FROM subjects;
DELETE FROM groups;
DELETE FROM specialties;
DELETE FROM faculties;

-- Очистка записей о миграциях seed-demo-data
DELETE FROM "SequelizeMeta" WHERE name LIKE '%seed%';

-- Сброс счетчиков
ALTER SEQUENCE faculties_id_seq RESTART WITH 1;
ALTER SEQUENCE specialties_id_seq RESTART WITH 1;
ALTER SEQUENCE groups_id_seq RESTART WITH 1;
ALTER SEQUENCE subjects_id_seq RESTART WITH 1;
ALTER SEQUENCE users_id_seq RESTART WITH 5;
ALTER SEQUENCE grades_id_seq RESTART WITH 1;

SELECT 'База данных очищена' as status;

