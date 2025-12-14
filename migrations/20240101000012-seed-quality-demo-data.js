'use strict';

const crypto = require('crypto');

function hashPassword(password) {
	return crypto.createHash('sha256').update(password).digest('hex');
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		console.log('🚀 Создание качественной демо-базы данных...');


		// 1. Создаем 2 факультета
		await queryInterface.bulkInsert('faculties', [
			{
				name: 'Физико-технический институт',
				shortName: 'ФИВТ',
				description: 'Физика, математика, информатика',
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				name: 'Факультет экономики и менеджмента',
				shortName: 'ФЭМ',
				description: 'Экономика, менеджмент, бизнес-аналитика',
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);

		// 2. Создаем специальности
		await queryInterface.bulkInsert('specialties', [
			// ФИВТ
			{ name: 'Прикладная информатика', code: '09.03.03', facultyId: 1, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Программная инженерия', code: '09.03.04', facultyId: 1, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			// ФЭМ
			{ name: 'Экономика', code: '38.03.01', facultyId: 2, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Менеджмент', code: '38.03.02', facultyId: 2, isActive: true, createdAt: new Date(), updatedAt: new Date() },
		]);

		// 3. Создаем группы
		await queryInterface.bulkInsert('groups', [
			// Прикладная информатика
			{ name: 'ПИ-21', specialtyId: 1, year: 2021, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'ПИ-22', specialtyId: 1, year: 2022, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			// Программная инженерия
			{ name: 'ПО-21', specialtyId: 2, year: 2021, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'ПО-22', specialtyId: 2, year: 2022, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			// Экономика
			{ name: 'Э-21', specialtyId: 3, year: 2021, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Э-22', specialtyId: 3, year: 2022, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			// Менеджмент
			{ name: 'М-21', specialtyId: 4, year: 2021, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'М-22', specialtyId: 4, year: 2022, isActive: true, createdAt: new Date(), updatedAt: new Date() },
		]);

		// 4. Создаем предметы
		await queryInterface.bulkInsert('subjects', [
			// IT предметы
			{ name: 'Программирование', description: 'Основы программирования', credits: 5, semester: 1, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Базы данных', description: 'Проектирование и работа с БД', credits: 4, semester: 3, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Веб-разработка', description: 'Создание веб-приложений', credits: 4, semester: 4, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Алгоритмы и структуры данных', description: 'Сложность алгоритмов', credits: 5, semester: 2, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Тестирование ПО', description: 'Методы тестирования', credits: 3, semester: 5, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			// Экономические предметы
			{ name: 'Микроэкономика', description: 'Основы микроэкономики', credits: 4, semester: 1, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Макроэкономика', description: 'Основы макроэкономики', credits: 4, semester: 2, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Финансовый менеджмент', description: 'Управление финансами', credits: 4, semester: 3, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Маркетинг', description: 'Основы маркетинга', credits: 3, semester: 4, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			// Общие предметы
			{ name: 'Математика', description: 'Высшая математика', credits: 6, semester: 1, isActive: true, createdAt: new Date(), updatedAt: new Date() },
			{ name: 'Английский язык', description: 'Иностранный язык', credits: 3, semester: 1, isActive: true, createdAt: new Date(), updatedAt: new Date() },
		]);

		// 5. Получаем ID преподавателя
		const teacher = await queryInterface.sequelize.query(
			`SELECT id FROM users WHERE email = 'teacher@dekanat.ru' LIMIT 1`,
			{ type: Sequelize.QueryTypes.SELECT }
		);
		const teacherId = teacher[0]?.id || 3;

		// 6. Назначаем предметы группам (group_subjects)
		const groupSubjects = [];

		// ПИ-21: Программирование, БД, Алгоритмы, Математика, Английский
		[1, 2, 4, 10, 11].forEach(subjectId => {
			groupSubjects.push({ groupId: 1, subjectId, teacherId, createdAt: new Date(), updatedAt: new Date() });
		});

		// ПИ-22: Программирование, Веб-разработка, Алгоритмы, Математика, Английский
		[1, 3, 4, 10, 11].forEach(subjectId => {
			groupSubjects.push({ groupId: 2, subjectId, teacherId, createdAt: new Date(), updatedAt: new Date() });
		});

		// ПО-21: Программирование, БД, Тестирование, Математика, Английский
		[1, 2, 5, 10, 11].forEach(subjectId => {
			groupSubjects.push({ groupId: 3, subjectId, teacherId, createdAt: new Date(), updatedAt: new Date() });
		});

		// ПО-22: Программирование, Веб-разработка, Математика, Английский
		[1, 3, 10, 11].forEach(subjectId => {
			groupSubjects.push({ groupId: 4, subjectId, teacherId, createdAt: new Date(), updatedAt: new Date() });
		});

		// Э-21: Микроэкономика, Макроэкономика, Математика, Английский
		[6, 7, 10, 11].forEach(subjectId => {
			groupSubjects.push({ groupId: 5, subjectId, teacherId, createdAt: new Date(), updatedAt: new Date() });
		});

		// Э-22: Микроэкономика, Финансовый менеджмент, Математика, Английский
		[6, 8, 10, 11].forEach(subjectId => {
			groupSubjects.push({ groupId: 6, subjectId, teacherId, createdAt: new Date(), updatedAt: new Date() });
		});

		// М-21: Микроэкономика, Финансовый менеджмент, Маркетинг, Математика
		[6, 8, 9, 10].forEach(subjectId => {
			groupSubjects.push({ groupId: 7, subjectId, teacherId, createdAt: new Date(), updatedAt: new Date() });
		});

		// М-22: Макроэкономика, Маркетинг, Математика, Английский
		[7, 9, 10, 11].forEach(subjectId => {
			groupSubjects.push({ groupId: 8, subjectId, teacherId, createdAt: new Date(), updatedAt: new Date() });
		});

		await queryInterface.bulkInsert('group_subjects', groupSubjects);

		// 7. Создаем студентов для каждой группы
		const students = [];
		const studentNames = [
			['Иванов', 'Алексей', 'Петрович'],
			['Петрова', 'Мария', 'Ивановна'],
			['Сидоров', 'Дмитрий', 'Александрович'],
			['Козлова', 'Анна', 'Сергеевна'],
			['Морозов', 'Андрей', 'Викторович'],
			['Новикова', 'Елена', 'Дмитриевна'],
		];

		for (let groupId = 1; groupId <= 8; groupId++) {
			studentNames.forEach(([lastName, firstName, middleName], index) => {
				students.push({
					email: `student.${lastName.toLowerCase()}.g${groupId}@dekanat.ru`,
					password: hashPassword('student123'),
					firstName,
					lastName,
					middleName,
					roleId: 4, // student
					groupId,
					isActive: true,
					createdAt: new Date(),
					updatedAt: new Date(),
				});
			});
		}

		await queryInterface.bulkInsert('users', students);

		// 8. Создаем оценки для студентов
		const grades = [];
		const gradeTypes = ['test', 'homework', 'exam', 'lab'];
		const gradeValues = [3, 4, 5]; // хорошие оценки для демо

		// Для каждой группы
		for (let groupId = 1; groupId <= 8; groupId++) {
			// Получаем студентов группы
			const groupStudents = await queryInterface.sequelize.query(
				`SELECT id FROM users WHERE "groupId" = ${groupId} AND "roleId" = 4`,
				{ type: Sequelize.QueryTypes.SELECT }
			);

			// Получаем предметы группы
			const groupSubjectsData = await queryInterface.sequelize.query(
				`SELECT "subjectId", "teacherId" FROM group_subjects WHERE "groupId" = ${groupId}`,
				{ type: Sequelize.QueryTypes.SELECT }
			);

			// Для каждого студента и предмета создаем 2-3 оценки
			groupStudents.forEach(student => {
				groupSubjectsData.forEach(gs => {
					// Создаем 2-3 случайные оценки
					const numGrades = 2 + Math.floor(Math.random() * 2); // 2 или 3 оценки
					for (let i = 0; i < numGrades; i++) {
						grades.push({
							studentId: student.id,
							subjectId: gs.subjectId,
							teacherId: gs.teacherId,
							gradeValue: gradeValues[Math.floor(Math.random() * gradeValues.length)],
							gradeType: gradeTypes[Math.floor(Math.random() * gradeTypes.length)],
							semester: 1,
							date: new Date(),
							createdAt: new Date(),
							updatedAt: new Date(),
						});
					}
				});
			});
		}

		await queryInterface.bulkInsert('grades', grades);

		console.log('✅ Создана качественная демо-база:');
		console.log('   - 2 факультета');
		console.log('   - 4 специальности');
		console.log('   - 8 групп');
		console.log('   - 48 студентов');
		console.log('   - 11 предметов');
		console.log('   - Предметы назначены группам');
		console.log('   - Созданы оценки для студентов');
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.bulkDelete('grades', null, {});
		await queryInterface.bulkDelete('group_subjects', null, {});
		await queryInterface.bulkDelete('users', { roleId: 4 }, {});
		await queryInterface.bulkDelete('subjects', null, {});
		await queryInterface.bulkDelete('groups', null, {});
		await queryInterface.bulkDelete('specialties', null, {});
		await queryInterface.bulkDelete('faculties', null, {});
	},
};

