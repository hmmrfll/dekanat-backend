require('dotenv').config();

module.exports = {
	development: {
		username: process.env.PG_USER || 'postgres',
		password: process.env.PG_PASSWORD || 'postgres',
		database: process.env.PG_DATABASE || 'dekanat_dev',
		host: process.env.PG_HOST || 'localhost',
		port: parseInt(process.env.PG_PORT) || 5432,
		dialect: 'postgres',
		logging: false,
	},
	test: {
		username: process.env.PG_USER || 'postgres',
		password: process.env.PG_PASSWORD || 'postgres',
		database: process.env.PG_DATABASE_TEST || 'dekanat_test',
		host: process.env.PG_HOST || 'localhost',
		port: parseInt(process.env.PG_PORT) || 5432,
		dialect: 'postgres',
		logging: false,
	},
	production: {
		username: process.env.PG_USER,
		password: process.env.PG_PASSWORD,
		database: process.env.PG_DATABASE,
		host: process.env.PG_HOST,
		port: parseInt(process.env.PG_PORT) || 5432,
		dialect: 'postgres',
		logging: false,
		ssl: process.env.NODE_ENV === 'production',
	},
};

