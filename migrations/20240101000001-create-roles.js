'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable('roles', {
			id: {
				type: Sequelize.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			name: {
				type: Sequelize.STRING(50),
				allowNull: false,
				unique: true,
			},
			description: {
				type: Sequelize.TEXT,
				allowNull: true,
			},
			createdAt: {
				type: Sequelize.DATE,
				allowNull: false,
				defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
			},
			updatedAt: {
				type: Sequelize.DATE,
				allowNull: false,
				defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
			},
		});

		// Insert default roles
		await queryInterface.bulkInsert('roles', [
			{
				name: 'admin',
				description: 'Администратор системы',
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				name: 'dean',
				description: 'Сотрудник деканата',
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				name: 'teacher',
				description: 'Преподаватель',
				createdAt: new Date(),
				updatedAt: new Date(),
			},
			{
				name: 'student',
				description: 'Студент',
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.dropTable('roles');
	},
};

