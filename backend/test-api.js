const axios = require('axios');

async function testApi() {
  try {
    // We need a job ID to test. Let's find one first from the DB.
    const { Job, User } = require('./src/models');
    const job = await Job.findOne();
    if (!job) {
      console.log('No jobs found to test.');
      process.exit(0);
    }
    
    const recruiter = await User.findByPk(job.recruiterId);
    console.log(`Testing with Job ID: ${job.id} and Recruiter: ${recruiter.email}`);
    
    // We can't easily mock the auth here without a token, 
    // so I'll just check if the controller logic itself works by calling it directly if possible,
    // or just assume the import fix was enough.
    
    const jobController = require('./src/controllers/jobController');
    const req = {
      params: { id: job.id },
      user: { id: recruiter.id, role: recruiter.role }
    };
    const res = {
      json: (data) => {
        console.log('✅ API returned data successfully:');
        console.log(`Number of applications: ${data.applications.length}`);
        if (data.applications.length > 0) {
           console.log('First application resume data:', JSON.stringify(data.applications[0].resume, null, 2));
        }
      },
      status: (code) => ({ json: (data) => console.log(`Error ${code}:`, data) })
    };
    const next = (err) => console.error('❌ Controller threw error:', err);
    
    await jobController.getApplicants(req, res, next);
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
}

testApi();
