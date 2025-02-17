import pkg from 'pg';
import dotenv from 'dotenv';
import createUserTable from '../models/user_model.js'
import createPropertTable from '../models/properties_model.js'
import createProjectTable from '../models/project_model.js';
import createDetailsTable from '../models/details_model.js';

dotenv.config();
const { Pool } = pkg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT)
});

pool.connect()
  .then(() =>
    {
      createUserTable();
      createPropertTable();
      createProjectTable();
      createDetailsTable();

      console.log('✅ Connected to PostgreSQL')
    }) 
  .catch(err => console.error('❌ Database connection error', err));

export default pool;
