import { Model, DataTypes, Sequelize } from 'sequelize';

export interface GroupAttributes {
	id?: number;
	name: string;
	year: number;
	facultyId?: number;
	specialtyId?: number;
	curatorId?: number;
	isActive: boolean;
	createdAt?: Date;
	updatedAt?: Date;
}

class Group extends Model<GroupAttributes> implements GroupAttributes {
	public id!: number;
	public name!: string;
	public year!: number;
	public facultyId?: number;
	public specialtyId?: number;
	public curatorId?: number;
	public isActive!: boolean;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;

	public static associate(models: any): void {
		Group.hasMany(models.User, { foreignKey: 'groupId', as: 'students' });
		Group.belongsTo(models.Faculty, { foreignKey: 'facultyId', as: 'faculty' });
		Group.belongsTo(models.Specialty, { foreignKey: 'specialtyId', as: 'specialty' });
		Group.belongsToMany(models.Subject, {
			through: 'group_subjects',
			foreignKey: 'groupId',
			as: 'subjects',
		});
	}
}

export function initGroup(sequelize: Sequelize): typeof Group {
	Group.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			name: {
				type: DataTypes.STRING(50),
				allowNull: false,
				unique: true,
			},
			year: {
				type: DataTypes.INTEGER,
				allowNull: false,
			},
			facultyId: {
				type: DataTypes.INTEGER,
				allowNull: true,
				references: {
					model: 'faculties',
					key: 'id',
				},
			},
			specialtyId: {
				type: DataTypes.INTEGER,
				allowNull: true,
				references: {
					model: 'specialties',
					key: 'id',
				},
			},
			curatorId: {
				type: DataTypes.INTEGER,
				allowNull: true,
			},
			isActive: {
				type: DataTypes.BOOLEAN,
				defaultValue: true,
			},
		},
		{
			sequelize,
			tableName: 'groups',
			timestamps: true,
		},
	);

	return Group;
}

export default Group;

