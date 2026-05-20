/**
 * Python Service Client
 * HTTP client for communicating with the Python NLP microservice
 */
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');

const PYTHON_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

/**
 * Send a PDF file to the Python service for resume parsing
 * @param {string} filePath - Absolute path to the uploaded PDF
 * @returns {Object} Parsed resume data (skills, experience, education, summary)
 */
async function parseResume(filePath) {
  try {
    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath));

    const response = await axios.post(`${PYTHON_URL}/parse-resume`, formData, {
      headers: formData.getHeaders(),
      timeout: 30000,
    });

    return response.data;
  } catch (error) {
    console.error('Python service parse error:', error.message);
    // Return fallback data if Python service is unavailable
    return {
      skills: [],
      experience: [],
      education: [],
      summary: 'Resume parsing service unavailable. Please try again later.',
      years_of_experience: 0,
      raw_text: '',
    };
  }
}

/**
 * Send resume and job data to Python service for matching
 * @param {Object} resumeData - Parsed resume data
 * @param {Object} jobData - Job details with required skills
 * @returns {Object} Match results (score, missing_skills, recommendations)
 */
async function matchJob(resumeData, jobData) {
  try {
    const response = await axios.post(`${PYTHON_URL}/match-job`, {
      resume: resumeData,
      job: jobData,
    }, {
      timeout: 15000,
    });

    return response.data;
  } catch (error) {
    console.error('Python service match error:', error.message);
    // Return fallback match data
    return {
      match_score: 0,
      missing_skills: [],
      recommendations: ['Unable to calculate match score. Please try again later.'],
    };
  }
}

module.exports = { parseResume, matchJob };
