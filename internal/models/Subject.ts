import { Model, DataTypes, Sequelize } from 'sequelize';

export interface SubjectAttributes {
	id?: number;
	name: string;
	description?: string;
	credits: number;
	semester: number;
	isActive: boolean;
	createdAt?: Date;
	updatedAt?: Date;
}

class Subject extends Model<SubjectAttributes> implements SubjectAttributes {
	public id!: number;
	public name!: string;
	public description?: string;
	public credits!: number;
	public semester!: number;
	public isActive!: boolean;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;

	public static associate(models: any): void {
		Subject.belongsToMany(models.Group, {
			through: 'group_subjects',
			foreignKey: 'subjectId',
			as: 'groups',
		});
		Subject.hasMany(models.Grade, { foreignKey: 'subjectId', as: 'grades' });
	}
}

export function initSubject(sequelize: Sequelize): typeof Subject {
	Subject.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			name: {
				type: DataTypes.STRING(255),
				allowNull: false,
			},
			description: {
				type: DataTypes.TEXT,
				allowNull: true,
			},
			credits: {
				type: DataTypes.INTEGER,
				allowNull: false,
				defaultValue: 3,
			},
			semester: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			isActive: {
				type: DataTypes.BOOLEAN,
				defaultValue: true,
			},
		},
		{
			sequelize,
			tableName: 'subjects',
			timestamps: true,
		},
	);

	return Subject;
}

export default Subject;

