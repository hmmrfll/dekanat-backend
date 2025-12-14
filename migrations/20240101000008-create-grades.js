'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable('grades', {
			id: {
				type: Sequelize.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			studentId: {
				type: Sequelize.INTEGER,
				allowNull: false,
				references: {
					model: 'users',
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
			teacherId: {
				type: Sequelize.INTEGER,
				allowNull: false,
				references: {
					model: 'users',
					key: 'id',
				},
				onUpdate: 'CASCADE',
				onDelete: 'RESTRICT',
			},
			gradeValue: {
				type: Sequelize.INTEGER,
				allowNull: false,
			},
			gradeType: {
				type: Sequelize.ENUM('exam', 'test', 'coursework', 'lab', 'homework'),
				allowNull: false,
			},
			semester: {
				type: Sequelize.INTEGER,
				allowNull: false,
			},
			date: {
				type: Sequelize.DATE,
				allowNull: false,
				defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
			},
			comment: {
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

		await queryInterface.addIndex('grades', ['studentId']);
		await queryInterface.addIndex('grades', ['subjectId']);
		await queryInterface.addIndex('grades', ['teacherId']);
		await queryInterface.addIndex('grades', ['semester']);
	},

	async down(queryInterface, Sequelize) {
		await queryInterface.dropTable('grades');
	},
};

