require('dotenv').config();
const mongoose = require('mongoose');
const Company = require('./models/Company');
const Job = require('./models/Job');
const Application = require('./models/Application');
const User = require('./models/User');

const seedData = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            console.error('Missing MONGODB_URI in .env file. Please add it and try again.');
            process.exit(1);
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB...');

        // Clear existing data
        await Company.deleteMany();
        await Job.deleteMany();
        await Application.deleteMany();
        await User.deleteMany();
        console.log('Cleared existing data...');

        // Seed Users (3)
        const users = [
            {
                name: 'John Jobseeker',
                email: 'jobseeker@example.com',
                password: 'password123',
                role: 'jobseeker'
            },
            {
                name: 'Emma Employer',
                email: 'employer@example.com',
                password: 'password123',
                role: 'employer'
            },
            {
                name: 'Alex Admin',
                email: 'admin@example.com',
                password: 'password123',
                role: 'admin'
            }
        ];

        const createdUsers = await User.create(users);
        console.log('Seeded 3 users...');

        // Seed Companies (5)
        const companies = [
            {
                name: 'Tech Innovators Inc.',
                logo: 'tech-innovators.jpg',
                website: 'https://techinnovators.com',
                description: 'Leading provider of software solutions.',
                industry: 'Software Development',
                foundedYear: 2010
            },
            {
                name: 'HealthPlus Systems',
                logo: 'healthplus.jpg',
                website: 'https://healthplus.com',
                description: 'Healthcare technology company.',
                industry: 'Healthcare',
                foundedYear: 2015
            },
            {
                name: 'EcoEnergy Corp',
                logo: 'ecoenergy.jpg',
                website: 'https://ecoenergy.org',
                description: 'Renewable energy solutions for a better tomorrow.',
                industry: 'Energy',
                foundedYear: 2008
            },
            {
                name: 'FinanceFlow',
                logo: 'financeflow.jpg',
                website: 'https://financeflow.io',
                description: 'Fintech startup revolutionizing payments.',
                industry: 'Fintech',
                foundedYear: 2018
            },
            {
                name: 'EduLearn Technologies',
                logo: 'edulearn.jpg',
                website: 'https://edulearn.net',
                description: 'EdTech platform for lifelong learners.',
                industry: 'Education',
                foundedYear: 2020
            }
        ];

        const createdCompanies = await Company.create(companies);
        console.log('Seeded 5 companies...');

        // Seed Jobs (15)
        const jobs = [
            {
                title: 'Senior React Developer',
                description: 'Looking for a senior frontend dev to build scalable web apps.',
                requirements: ['5+ years React', 'Redux', 'TypeScript'],
                salaryMin: 120000,
                salaryMax: 160000,
                type: 'remote',
                location: 'San Francisco, CA (Remote)',
                company: createdCompanies[0]._id,
                deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Backend Node.js Engineer',
                description: 'Design and build high performance microservices.',
                requirements: ['Node.js', 'Express', 'MongoDB'],
                salaryMin: 100000,
                salaryMax: 140000,
                type: 'full-time',
                location: 'Austin, TX',
                company: createdCompanies[0]._id,
                deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Healthcare IT Consultant',
                description: 'Consult on implementation of health systems.',
                requirements: ['Health IT experience', 'Communication skills'],
                salaryMin: 90000,
                salaryMax: 120000,
                type: 'full-time',
                location: 'New York, NY',
                company: createdCompanies[1]._id,
                deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Data Scientist',
                description: 'Analyze healthcare data for trends.',
                requirements: ['Python', 'SQL', 'Machine Learning'],
                salaryMin: 110000,
                salaryMax: 150000,
                type: 'remote',
                location: 'Boston, MA (Remote)',
                company: createdCompanies[1]._id,
                deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Sustainability Engineer',
                description: 'Work on green tech products.',
                requirements: ['Mechanical Engineering', 'CAD', 'Sustainability focus'],
                salaryMin: 85000,
                salaryMax: 110000,
                type: 'full-time',
                location: 'Seattle, WA',
                company: createdCompanies[2]._id,
                deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'React Native Developer',
                description: 'Build mobile app for energy monitoring.',
                requirements: ['React Native', 'Mobile UI/UX', 'API integration'],
                salaryMin: 100000,
                salaryMax: 130000,
                type: 'remote',
                location: 'Denver, CO',
                company: createdCompanies[2]._id,
                deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Product Manager',
                description: 'Lead the development of our flagship fintech product.',
                requirements: ['Agile', 'Fintech domain', 'Leadership'],
                salaryMin: 130000,
                salaryMax: 170000,
                type: 'full-time',
                location: 'Chicago, IL',
                company: createdCompanies[3]._id,
                deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Security Analyst',
                description: 'Ensure our payment systems are secure.',
                requirements: ['Cybersecurity', 'Compliance', 'Penetration testing'],
                salaryMin: 105000,
                salaryMax: 145000,
                type: 'full-time',
                location: 'Chicago, IL',
                company: createdCompanies[3]._id,
                deadline: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'DevOps Engineer',
                description: 'Manage our cloud infrastructure.',
                requirements: ['AWS', 'Docker', 'Kubernetes'],
                salaryMin: 120000,
                salaryMax: 160000,
                type: 'remote',
                location: 'Remote',
                company: createdCompanies[3]._id,
                deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Instructional Designer',
                description: 'Create engaging course materials.',
                requirements: ['Curriculum design', 'E-learning tools'],
                salaryMin: 70000,
                salaryMax: 90000,
                type: 'part-time',
                location: 'Atlanta, GA',
                company: createdCompanies[4]._id,
                deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Frontend Vue Developer',
                description: 'Build interactive UI for students.',
                requirements: ['Vue.js', 'CSS/SCSS', 'JavaScript'],
                salaryMin: 90000,
                salaryMax: 120000,
                type: 'remote',
                location: 'Remote',
                company: createdCompanies[4]._id,
                deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Marketing Specialist',
                description: 'Drive user acquisition campaigns.',
                requirements: ['Digital Marketing', 'SEO', 'Analytics'],
                salaryMin: 65000,
                salaryMax: 85000,
                type: 'full-time',
                location: 'Atlanta, GA',
                company: createdCompanies[4]._id,
                deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Full Stack Engineer',
                description: 'End-to-end development for internal tools.',
                requirements: ['React', 'Node.js', 'PostgreSQL'],
                salaryMin: 110000,
                salaryMax: 150000,
                type: 'remote',
                location: 'Remote',
                company: createdCompanies[0]._id,
                deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'QA Engineer',
                description: 'Automated and manual testing of healthcare platform.',
                requirements: ['Selenium', 'Cypress', 'API Testing'],
                salaryMin: 80000,
                salaryMax: 110000,
                type: 'full-time',
                location: 'New York, NY',
                company: createdCompanies[1]._id,
                deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000)
            },
            {
                title: 'Customer Support Representative',
                description: 'Help students with technical issues.',
                requirements: ['Communication', 'Patience', 'Zendesk'],
                salaryMin: 40000,
                salaryMax: 50000,
                type: 'part-time',
                location: 'Remote',
                company: createdCompanies[4]._id,
                deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)
            }
        ];

        const employer = createdUsers.find(u => u.role === 'employer');
        const jobsWithEmployer = jobs.map(job => ({
            ...job,
            postedBy: employer._id
        }));

        await Job.create(jobsWithEmployer);
        console.log('Seeded 15 jobs...');

        console.log('Data import successful!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedData();
