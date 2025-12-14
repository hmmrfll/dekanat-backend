import { Model, DataTypes, Sequelize } from 'sequelize';

export interface FacultyAttributes {
	id?: number;
	name: string;
	shortName?: string;
	description?: string;
	isActive: boolean;
	createdAt?: Date;
	updatedAt?: Date;
}

class Faculty extends Model<FacultyAttributes> implements FacultyAttributes {
	public id!: number;
	public name!: string;
	public shortName?: string;
	public description?: string;
	public isActive!: boolean;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;

	public static associate(models: any): void {
		Faculty.hasMany(models.Group, { foreignKey: 'facultyId', as: 'groups' });
		Faculty.hasMany(models.Specialty, { foreignKey: 'facultyId', as: 'specialties' });
	}
}

export function initFaculty(sequelize: Sequelize): typeof Faculty {
	Faculty.init(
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
			shortName: {
				type: DataTypes.STRING(50),
				allowNull: true,
			},
			description: {
				type: DataTypes.TEXT,
				allowNull: true,
			},
			isActive: {
				type: DataTypes.BOOLEAN,
				defaultValue: true,
			},
		},
		{
			sequelize,
			tableName: 'faculties',
			timestamps: true,
		},
	);

	return Faculty;
}

export default Faculty;

