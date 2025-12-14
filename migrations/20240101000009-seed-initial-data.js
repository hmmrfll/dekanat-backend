'use strict';

const crypto = require('crypto');

function hashPassword(password) {
	return crypto.createHash('sha256').update(password).digest('hex');
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		// Create admin user
		await queryInterface.bulkInsert('users', [
			{
				email: 'admin@dekanat.ru',
				password: hashPassword('admin123'),
				firstName: 'Администратор',
				lastName: 'Системы',
				middleName: null,
				roleId: 1,
				groupId: null,
				phone: null,
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);

		// Create faculties
		await queryInterface.bulkInsert('faculties', [
			{
				name: 'Факультет информатики и вычислительной техники',
				shortName: 'ФИВТ',
				description: 'Готовит специалистов в области информационных технологий',
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				name: 'Математический факультет',
				shortName: 'МатФак',
				description: 'Готовит специалистов в области математики и прикладной математики',
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);

		// Create specialties
		await queryInterface.bulkInsert('specialties', [
			{
				name: 'Прикладная информатика',
				code: '09.03.03',
				facultyId: 1,
				description: 'Разработка и внедрение информационных систем',
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				name: 'Информационные системы и технологии',
				code: '09.03.02',
				facultyId: 1,
				description: 'Проектирование и администрирование информационных систем',
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);

		// Create subjects
		await queryInterface.bulkInsert('subjects', [
			{
				name: 'Математический анализ',
				description: 'Основы математического анализа',
				credits: 4,
				semester: 1,
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				name: 'Программирование',
				description: 'Основы программирования на языках высокого уровня',
				credits: 5,
				semester: 1,
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				name: 'Базы данных',
				description: 'Проектирование и разработка баз данных',
				credits: 4,
				semester: 3,
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				name: 'Веб-программирование',
				description: 'Разработка веб-приложений',
				credits: 4,
				semester: 4,
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.bulkDelete('subjects', null, {});
		await queryInterface.bulkDelete('specialties', null, {});
		await queryInterface.bulkDelete('faculties', null, {});
		await queryInterface.bulkDelete('users', { email: 'admin@dekanat.ru' }, {});
	},
};

