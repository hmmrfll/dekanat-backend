import { Router } from 'express';
import { Pool } from 'pg';
import Logger from '../shared/logger/logger';
import JwtAuthMiddleware from '../shared/middleware/jwtAuth';

import AuthController from '../controllers/AuthController';
import UsersController from '../controllers/UsersController';
import GroupsController from '../controllers/GroupsController';
import SubjectsController from '../controllers/SubjectsController';
import GradesController from '../controllers/GradesController';
import FacultiesController from '../controllers/FacultiesController';
import SpecialtiesController from '../controllers/SpecialtiesController';

export function createRoutes(pool: Pool, logger: Logger): Router {
	const router = Router();
	const jwtAuth = new JwtAuthMiddleware(logger);

	// Initialize controllers
	const authController = new AuthController(pool, logger);
	const usersController = new UsersController(pool, logger);
	const groupsController = new GroupsController(pool, logger);
	const subjectsController = new SubjectsController(pool, logger);
	const gradesController = new GradesController(pool, logger);
	const facultiesController = new FacultiesController(pool, logger);
	const specialtiesController = new SpecialtiesController(pool, logger);

	// Auth routes (public)
	router.post('/auth/login', (req, res) => authController.login(req, res));
	router.post('/auth/register', (req, res) => authController.register(req, res));

	// Protected routes
	router.get('/auth/profile', jwtAuth.authenticate(), (req, res) => authController.getProfile(req, res));

	// Users routes (admin, dean)
	router.get('/users', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		usersController.getAll(req, res),
	);
	router.get('/users/:id', jwtAuth.authenticate(), (req, res) => usersController.getById(req, res));
	router.post('/users', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		usersController.create(req, res),
	);
	router.put('/users/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		usersController.update(req, res),
	);
	router.delete('/users/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin'), (req, res) =>
		usersController.delete(req, res),
	);

	// Groups routes
	router.get('/groups', jwtAuth.authenticate(), (req, res) => groupsController.getAll(req, res));
	router.get('/groups/:id', jwtAuth.authenticate(), (req, res) => groupsController.getById(req, res));
	router.get('/groups/:id/students', jwtAuth.authenticate(), (req, res) => groupsController.getStudents(req, res));
	router.post('/groups', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		groupsController.create(req, res),
	);
	router.put('/groups/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		groupsController.update(req, res),
	);
	router.delete('/groups/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin'), (req, res) =>
		groupsController.delete(req, res),
	);

	// Subjects routes
	router.get('/subjects', jwtAuth.authenticate(), (req, res) => subjectsController.getAll(req, res));
	router.get('/subjects/:id', jwtAuth.authenticate(), (req, res) => subjectsController.getById(req, res));
	router.post('/subjects', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		subjectsController.create(req, res),
	);
	router.put('/subjects/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		subjectsController.update(req, res),
	);
	router.delete('/subjects/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin'), (req, res) =>
		subjectsController.delete(req, res),
	);
	router.post('/subjects/assign', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		subjectsController.assignToGroup(req, res),
	);
	router.post('/subjects/link-specialty', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		subjectsController.linkToSpecialty(req, res),
	);
	router.get('/groups/:groupId/subjects', jwtAuth.authenticate(), (req, res) =>
		subjectsController.getGroupSubjects(req, res),
	);

	// Grades routes
	router.get('/grades', jwtAuth.authenticate(), (req, res) => gradesController.getAll(req, res));
	router.get('/grades/:id', jwtAuth.authenticate(), (req, res) => gradesController.getById(req, res));
	router.get('/students/:studentId/grades', jwtAuth.authenticate(), (req, res) =>
		gradesController.getStudentGrades(req, res),
	);
	router.post('/grades', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean', 'teacher'), (req, res) =>
		gradesController.create(req, res),
	);
	router.put('/grades/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean', 'teacher'), (req, res) =>
		gradesController.update(req, res),
	);
	router.delete('/grades/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		gradesController.delete(req, res),
	);
	router.get('/grades/statistics', jwtAuth.authenticate(), (req, res) => gradesController.getStatistics(req, res));

	// Faculties routes
	router.get('/faculties', jwtAuth.authenticate(), (req, res) => facultiesController.getAll(req, res));
	router.get('/faculties/:id', jwtAuth.authenticate(), (req, res) => facultiesController.getById(req, res));
	router.post('/faculties', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		facultiesController.create(req, res),
	);
	router.put('/faculties/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		facultiesController.update(req, res),
	);
	router.delete('/faculties/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin'), (req, res) =>
		facultiesController.delete(req, res),
	);

	// Specialties routes
	router.get('/specialties', jwtAuth.authenticate(), (req, res) => specialtiesController.getAll(req, res));
	router.get('/specialties/:id', jwtAuth.authenticate(), (req, res) => specialtiesController.getById(req, res));
	router.post('/specialties', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		specialtiesController.create(req, res),
	);
	router.put('/specialties/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin', 'dean'), (req, res) =>
		specialtiesController.update(req, res),
	);
	router.delete('/specialties/:id', jwtAuth.authenticate(), jwtAuth.requireRole('admin'), (req, res) =>
		specialtiesController.delete(req, res),
	);

	return router;
}

