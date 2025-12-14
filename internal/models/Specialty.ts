import { Model, DataTypes, Sequelize } from 'sequelize';

export interface SpecialtyAttributes {
	id?: number;
	name: string;
	code: string;
	facultyId: number;
	description?: string;
	isActive: boolean;
	createdAt?: Date;
	updatedAt?: Date;
}

class Specialty extends Model<SpecialtyAttributes> implements SpecialtyAttributes {
	public id!: number;
	public name!: string;
	public code!: string;
	public facultyId!: number;
	public description?: string;
	public isActive!: boolean;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;

	public static associate(models: any): void {
		Specialty.belongsTo(models.Faculty, { foreignKey: 'facultyId', as: 'faculty' });
		Specialty.hasMany(models.Group, { foreignKey: 'specialtyId', as: 'groups' });
	}
}

export function initSpecialty(sequelize: Sequelize): typeof Specialty {
	Specialty.init(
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
			code: {
				type: DataTypes.STRING(50),
				allowNull: false,
				unique: true,
			},
			facultyId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'faculties',
					key: 'id',
				},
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
			tableName: 'specialties',
			timestamps: true,
		},
	);

	return Specialty;
}

export default Specialty;

