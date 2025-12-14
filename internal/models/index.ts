import { Sequelize } from 'sequelize';
import { initRole } from './Role';
import { initUser } from './User';
import { initFaculty } from './Faculty';
import { initSpecialty } from './Specialty';
import { initGroup } from './Group';
import { initSubject } from './Subject';
import { initGrade } from './Grade';

export function initModels(sequelize: Sequelize) {
	const Role = initRole(sequelize);
	const User = initUser(sequelize);
	const Faculty = initFaculty(sequelize);
	const Specialty = initSpecialty(sequelize);
	const Group = initGroup(sequelize);
	const Subject = initSubject(sequelize);
	const Grade = initGrade(sequelize);

	const models = {
		Role,
		User,
		Faculty,
		Specialty,
		Group,
		Subject,
		Grade,
	};

	// Setup associations
	Object.values(models).forEach((model: any) => {
		if (model.associate) {
			model.associate(models);
		}
	});

	return models;
}

export { default as Role } from './Role';
export { default as User } from './User';
export { default as Faculty } from './Faculty';
export { default as Specialty } from './Specialty';
export { default as Group } from './Group';
export { default as Subject } from './Subject';
export { default as Grade } from './Grade';

