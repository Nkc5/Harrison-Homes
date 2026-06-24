import pkg from 'pg';
import dotenv from 'dotenv';
import createUserTable from '../models/user_model.js'
import createPropertTable from '../models/properties_model.js'
import createProjectTable from '../models/project_model.js';
import createDetailsTable from '../models/details_model.js';
import createUserSubmissionTable from '../models/user_submission_model.js';
import createImageTable from '../models/images_model.js';
import createVideoTable from '../models/videos_model.js';
import createBlogTable from '../models/blog_model.js';
import createServiceTable from '../models/services_model.js';
import createTestimonialTable from '../models/testimonial_model.js';
import createHeroTable from '../models/hero_model.js';
import createLatestProjectTable from '../models/latest_projects.js';
import createFAQTable from '../models/faqs_model.js';
import createBlogTypeTable from '../models/blog_type_model.js';
import createTokenTable from '../models/token_model.js';

dotenv.config();
const { Pool } = pkg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
  //  ssl: { rejectUnauthorized: false },
});

pool.connect()
  .then( () =>
    {
      createUserTable();
      createPropertTable();
      createProjectTable();
      createDetailsTable();
      createUserSubmissionTable();
      createImageTable();
      createVideoTable();
      createBlogTable();
      createServiceTable();
      createTestimonialTable();
      createHeroTable();
      createLatestProjectTable();
      createFAQTable();
      createBlogTypeTable();
      createTokenTable();

      console.log('✅ Connected to PostgreSQL')
    }) 
  .catch(err => console.error('❌ Database connection error', err));

export default pool;
