import { Model, DataTypes, Sequelize } from 'sequelize';

export interface UserAttributes {
	id?: number;
	email: string;
	password: string;
	firstName: string;
	lastName: string;
	middleName?: string;
	roleId: number;
	groupId?: number;
	phone?: string;
	isActive: boolean;
	createdAt?: Date;
	updatedAt?: Date;
}

class User extends Model<UserAttributes> implements UserAttributes {
	public id!: number;
	public email!: string;
	public password!: string;
	public firstName!: string;
	public lastName!: string;
	public middleName?: string;
	public roleId!: number;
	public groupId?: number;
	public phone?: string;
	public isActive!: boolean;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;

	public static associate(models: any): void {
		User.belongsTo(models.Role, { foreignKey: 'roleId', as: 'role' });
		User.belongsTo(models.Group, { foreignKey: 'groupId', as: 'group' });
		User.hasMany(models.Grade, { foreignKey: 'studentId', as: 'grades' });
		User.hasMany(models.Grade, { foreignKey: 'teacherId', as: 'givenGrades' });
	}
}

export function initUser(sequelize: Sequelize): typeof User {
	User.init(
		{
			id: {
				type: DataTypes.INTEGER,
				autoIncrement: true,
				primaryKey: true,
			},
			email: {
				type: DataTypes.STRING(255),
				allowNull: false,
				unique: true,
			},
			password: {
				type: DataTypes.STRING(255),
				allowNull: false,
			},
			firstName: {
				type: DataTypes.STRING(100),
				allowNull: false,
			},
			lastName: {
				type: DataTypes.STRING(100),
				allowNull: false,
			},
			middleName: {
				type: DataTypes.STRING(100),
				allowNull: true,
			},
			roleId: {
				type: DataTypes.INTEGER,
				allowNull: false,
				references: {
					model: 'roles',
					key: 'id',
				},
			},
			groupId: {
				type: DataTypes.INTEGER,
				allowNull: true,
				references: {
					model: 'groups',
					key: 'id',
				},
			},
			phone: {
				type: DataTypes.STRING(20),
				allowNull: true,
			},
			isActive: {
				type: DataTypes.BOOLEAN,
				defaultValue: true,
			},
		},
		{
			sequelize,
			tableName: 'users',
			timestamps: true,
		},
	);

	return User;
}

export default User;

