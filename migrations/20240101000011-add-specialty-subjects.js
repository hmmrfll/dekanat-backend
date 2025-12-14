'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		// Добавляем связь предметов со специальностями
		await queryInterface.addColumn('subjects', 'specialtyId', {
			type: Sequelize.INTEGER,
			allowNull: true,
			references: {
				model: 'specialties',
				key: 'id',
			},
			onUpdate: 'CASCADE',
			onDelete: 'SET NULL',
		});
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.removeColumn('subjects', 'specialtyId');
	},
};

