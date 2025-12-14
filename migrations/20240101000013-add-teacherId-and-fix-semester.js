'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		// Проверяем, существует ли поле teacherId
		const tableDescription = await queryInterface.describeTable('subjects');

		if (!tableDescription.teacherId) {
			await queryInterface.addColumn('subjects', 'teacherId', {
				type: Sequelize.INTEGER,
				allowNull: true,
				references: {
					model: 'users',
					key: 'id',
				},
				onUpdate: 'CASCADE',
				onDelete: 'SET NULL',
			});
			console.log('✅ Добавлено поле teacherId в subjects');
		}

		// Делаем semester необязательным
		await queryInterface.changeColumn('subjects', 'semester', {
			type: Sequelize.INTEGER,
			allowNull: true,
		});
		console.log('✅ Поле semester теперь необязательное');

		// Создаем таблицу specialty_subjects
		const tables = await queryInterface.showAllTables();
		if (!tables.includes('specialty_subjects')) {
			await queryInterface.createTable('specialty_subjects', {
				id: {
					type: Sequelize.INTEGER,
					autoIncrement: true,
					primaryKey: true,
				},
				specialtyId: {
					type: Sequelize.INTEGER,
					allowNull: false,
					references: {
						model: 'specialties',
						key: 'id',
					},
					onUpdate: 'CASCADE',
					onDelete: 'CASCADE',
				},
				subjectId: {
					type: Sequelize.INTEGER,
					allowNull: false,
					references: {
						model: 'subjects',
						key: 'id',
					},
					onUpdate: 'CASCADE',
					onDelete: 'CASCADE',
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

			await queryInterface.addConstraint('specialty_subjects', {
				fields: ['specialtyId', 'subjectId'],
				type: 'unique',
				name: 'unique_specialty_subject',
			});
			console.log('✅ Создана таблица specialty_subjects');
		}
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.dropTable('specialty_subjects');
		await queryInterface.changeColumn('subjects', 'semester', {
			type: Sequelize.INTEGER,
			allowNull: false,
		});
		await queryInterface.removeColumn('subjects', 'teacherId');
	},
};

