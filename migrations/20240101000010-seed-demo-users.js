'use strict';

const crypto = require('crypto');

function hashPassword(password) {
	return crypto.createHash('sha256').update(password).digest('hex');
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		// Проверяем, существуют ли уже эти пользователи
		const existingUsers = await queryInterface.sequelize.query(
			`SELECT email FROM users WHERE email IN ('dean@dekanat.ru', 'teacher@dekanat.ru', 'student@dekanat.ru')`,
			{ type: Sequelize.QueryTypes.SELECT }
		);

		if (existingUsers.length > 0) {
			console.log('Demo users already exist, skipping...');
			return;
		}

		// Создаем демо пользователей
		await queryInterface.bulkInsert('users', [
			{
				email: 'dean@dekanat.ru',
				password: hashPassword('dean123'),
				firstName: 'Мария',
				lastName: 'Петрова',
				middleName: 'Ивановна',
				roleId: 2, // dean
				groupId: null,
				phone: '+79001234567',
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				email: 'teacher@dekanat.ru',
				password: hashPassword('teacher123'),
				firstName: 'Иван',
				lastName: 'Сидоров',
				middleName: 'Петрович',
				roleId: 3, // teacher
				groupId: null,
				phone: '+79007654321',
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				email: 'student@dekanat.ru',
				password: hashPassword('student123'),
				firstName: 'Алексей',
				lastName: 'Иванов',
				middleName: 'Сергеевич',
				roleId: 4, // student
				groupId: null, // Можно назначить группу позже
				phone: '+79009876543',
				isActive: true,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);

		console.log('Demo users created successfully!');
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.bulkDelete('users', {
			email: {
				[Sequelize.Op.in]: ['dean@dekanat.ru', 'teacher@dekanat.ru', 'student@dekanat.ru'],
			},
		});
	},
};

