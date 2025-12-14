import { Model, DataTypes, Sequelize } from 'sequelize';

export interface RoleAttributes {
	id?: number;
	name: string;
	description?: string;
	createdAt?: Date;
	updatedAt?: Date;
}

class Role extends Model<RoleAttributes> implements RoleAttributes {
	public id!: number;
	public name!: string;
	public description?: string;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;

	public static associate(models: any): void {
		Role.hasMany(models.User, { foreignKey: 'roleId', as: 'users' });
	}
}

export function initRole(sequelize: Sequelize): typeof Role {
	Role.init(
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
			description: {
				type: DataTypes.TEXT,
				allowNull: true,
			},
		},
		{
			sequelize,
			tableName: 'roles',
			timestamps: true,
		},
	);

	return Role;
}

export default Role;

