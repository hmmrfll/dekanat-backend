import { Model, DataTypes, Sequelize } from 'sequelize';

export interface GradeAttributes {
	id?: number;
	studentId: number;
	subjectId: number;
	teacherId: number;
	gradeValue: number;
	gradeType: 'exam' | 'test' | 'coursework' | 'lab' | 'homework';
	semester: number;
	date: Date;
	comment?: string;
	createdAt?: Date;
	updatedAt?: Date;
}

class Grade extends Model<GradeAttributes> implements GradeAttributes {
	public id!: number;
	public studentId!: number;
	public subjectId!: number;
	public teacherId!: number;
	public gradeValue!: number;
	public gradeType!: 'exam' | 'test' | 'coursework' | 'lab' | 'homework';
	public semester!: number;
	public date!: Date;
	public comment?: string;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;

	public static associate(models: any): void {
		Grade.belongsTo(models.User, { foreignKey: 'studentId', as: 'student' });
		Grade.belongsTo(models.User, { foreignKey: 'teacherId', as: 'teacher' });
		Grade.belongsTo(models.Subject, { foreignKey: 'subjectId', as: 'subject' });
	}
}

export function initGrade(sequelize: Sequelize): typeof Grade {
	Grade.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			studentId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'users',
					key: 'id',
				},
			},
			subjectId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'subjects',
					key: 'id',
				},
			},
			teacherId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'users',
					key: 'id',
				},
			},
			gradeValue: {
				type: DataTypes.INTEGER,
				allowNull: false,
				validate: {
					min: 0,
					max: 100,
				},
			},
			gradeType: {
				type: DataTypes.ENUM('exam', 'test', 'coursework', 'lab', 'homework'),
				allowNull: false,
			},
			semester: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			date: {
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW,
			},
			comment: {
				type: DataTypes.TEXT,
				allowNull: true,
			},
		},
		{
			sequelize,
			tableName: 'grades',
			timestamps: true,
		},
	);

	return Grade;
}

export default Grade;

