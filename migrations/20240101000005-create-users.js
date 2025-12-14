'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable('users', {
			id: {
				type: Sequelize.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			email: {
				type: Sequelize.STRING(255),
				allowNull: false,
				unique: true,
			},
			password: {
				type: Sequelize.STRING(255),
				allowNull: false,
			},
			firstName: {
				type: Sequelize.STRING(100),
				allowNull: false,
			},
			lastName: {
				type: Sequelize.STRING(100),
				allowNull: false,
			},
			middleName: {
				type: Sequelize.STRING(100),
				allowNull: true,
			},
			roleId: {
				type: Sequelize.INTEGER,
				allowNull: false,
				references: {
					model: 'roles',
					key: 'id',
				},
				onUpdate: 'CASCADE',
				onDelete: 'RESTRICT',
			},
			groupId: {
				type: Sequelize.INTEGER,
				allowNull: true,
				references: {
					model: 'groups',
					key: 'id',
				},
				onUpdate: 'CASCADE',
				onDelete: 'SET NULL',
			},
			phone: {
				type: Sequelize.STRING(20),
				allowNull: true,
			},
			isActive: {
				type: Sequelize.BOOLEAN,
				defaultValue: true,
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

		await queryInterface.addIndex('users', ['email']);
		await queryInterface.addIndex('users', ['roleId']);
		await queryInterface.addIndex('users', ['groupId']);
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.dropTable('users');
	},
};

