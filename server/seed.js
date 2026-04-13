const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const sequelize = require('./config/db');
const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');
const SavedJob = require('./models/SavedJob');

// Associations
Application.belongsTo(User, { foreignKey: 'applicantId', as: 'applicant' });
Application.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

const seed = async () => {
  await sequelize.sync({ force: true });
  console.log('Tables created');

  // Admin
  const adminPass = await bcrypt.hash('admin123', 12);
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@careernest.com',
    password: adminPass,
    role: 'admin',
  });

  // Demo user
  const userPass = await bcrypt.hash('user123', 12);
  await User.create({
    name: 'Rahul Sharma',
    email: 'user@careernest.com',
    password: userPass,
    role: 'user',
    phone: '+91 98765 43210',
    location: 'Mumbai, Maharashtra',
    skills: ['React', 'Node.js', 'MongoDB', 'JavaScript'],
    experience: '1-3 years',
    education: 'B.Tech Computer Science',
    bio: 'Full-stack developer with 3 years of experience.',
  });

  // Jobs
  const jobs = [
    { title: 'Senior React Developer', company: 'TechCorp India', location: 'Bangalore, Karnataka', type: 'Full-time', category: 'Technology', description: 'We are looking for a Senior React Developer to join our growing team. You will be responsible for building and maintaining high-quality web applications.', requirements: ['5+ years of React experience', 'Strong JavaScript/TypeScript skills', 'Experience with Redux', 'Knowledge of REST APIs'], responsibilities: ['Build reusable UI components', 'Optimize application performance', 'Collaborate with backend team', 'Code reviews and mentoring'], salaryMin: 1200000, salaryMax: 2000000, experience: '5-8 years', skills: ['React', 'TypeScript', 'Redux', 'Node.js'], openings: 3, postedBy: admin.id },
    { title: 'Full Stack Developer', company: 'Infosys', location: 'Hyderabad, Telangana', type: 'Full-time', category: 'Technology', description: 'Join Infosys as a Full Stack Developer and work on cutting-edge projects for global clients.', requirements: ['3+ years full stack experience', 'Proficiency in React and Node.js', 'MySQL/PostgreSQL experience'], responsibilities: ['Develop frontend and backend features', 'Design database schemas', 'Deploy applications on AWS'], salaryMin: 800000, salaryMax: 1400000, experience: '3-5 years', skills: ['React', 'Node.js', 'MySQL', 'AWS'], openings: 5, postedBy: admin.id },
    { title: 'Product Manager', company: 'Flipkart', location: 'Bangalore, Karnataka', type: 'Full-time', category: 'Technology', description: 'Lead product strategy and roadmap for our e-commerce platform serving millions of users.', requirements: ['5+ years PM experience', 'Strong analytical skills', 'Experience with agile methodologies'], responsibilities: ['Define product vision', 'Work with engineering and design', 'Analyze user metrics'], salaryMin: 2000000, salaryMax: 3500000, experience: '5-8 years', skills: ['Product Strategy', 'Agile', 'Data Analysis', 'SQL'], openings: 2, postedBy: admin.id },
    { title: 'UI/UX Designer', company: 'Swiggy', location: 'Bangalore, Karnataka', type: 'Full-time', category: 'Design', description: 'Design beautiful and intuitive user experiences for our food delivery platform.', requirements: ['3+ years UI/UX experience', 'Proficiency in Figma', 'Strong portfolio'], responsibilities: ['Create wireframes and prototypes', 'Conduct user research', 'Design system maintenance'], salaryMin: 900000, salaryMax: 1600000, experience: '3-5 years', skills: ['Figma', 'Adobe XD', 'User Research', 'Prototyping'], openings: 2, postedBy: admin.id },
    { title: 'Data Scientist', company: 'Amazon', location: 'Hyderabad, Telangana', type: 'Full-time', category: 'Technology', description: 'Apply machine learning and statistical analysis to solve complex business problems at Amazon.', requirements: ['Masters/PhD in relevant field', 'Python and R proficiency', 'ML/DL experience'], responsibilities: ['Build predictive models', 'Analyze large datasets', 'Present insights to stakeholders'], salaryMin: 2500000, salaryMax: 4000000, experience: '3-5 years', skills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow'], openings: 4, postedBy: admin.id },
    { title: 'Digital Marketing Manager', company: 'Zomato', location: 'Gurugram, Haryana', type: 'Full-time', category: 'Marketing', description: 'Lead digital marketing campaigns to drive user acquisition and engagement for Zomato.', requirements: ['4+ years digital marketing experience', 'SEO/SEM expertise', 'Social media management'], responsibilities: ['Plan and execute campaigns', 'Manage marketing budget', 'Track and report KPIs'], salaryMin: 1000000, salaryMax: 1800000, experience: '3-5 years', skills: ['SEO', 'Google Ads', 'Social Media', 'Analytics'], openings: 1, postedBy: admin.id },
    { title: 'DevOps Engineer', company: 'Microsoft', location: 'Remote', type: 'Remote', category: 'Technology', description: 'Build and maintain CI/CD pipelines and cloud infrastructure for Microsoft Azure services.', requirements: ['3+ years DevOps experience', 'Azure/AWS expertise', 'Docker and Kubernetes'], responsibilities: ['Manage cloud infrastructure', 'Automate deployment pipelines', 'Monitor system performance'], salaryMin: 1500000, salaryMax: 2500000, experience: '3-5 years', skills: ['Azure', 'Docker', 'Kubernetes', 'Terraform'], openings: 3, postedBy: admin.id },
    { title: 'Frontend Developer Intern', company: 'Razorpay', location: 'Bangalore, Karnataka', type: 'Internship', category: 'Technology', description: 'Join Razorpay as a Frontend Intern and work on real payment products used by millions.', requirements: ['Knowledge of HTML, CSS, JavaScript', 'React basics', 'Currently pursuing B.Tech/MCA'], responsibilities: ['Build UI components', 'Fix bugs', 'Write unit tests'], salaryMin: 30000, salaryMax: 50000, experience: 'Fresher', skills: ['React', 'JavaScript', 'CSS', 'HTML'], openings: 10, postedBy: admin.id },
  ];

  await Job.bulkCreate(jobs);

  console.log('✅ Seed data created successfully!');
  console.log('Admin: admin@careernest.com / admin123');
  console.log('User:  user@careernest.com / user123');
  await sequelize.close();
};

seed().catch((err) => { console.error(err.message); process.exit(1); });
