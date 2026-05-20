"""
Resume Intelligence Platform - Python NLP Microservice
Flask application for resume parsing and job matching
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import os

from app.services.parser import parse_resume_file
from app.services.matcher import match_resume_to_job

app = Flask(__name__)
CORS(app)

# Upload folder for temporary file processing
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'temp_uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'service': 'python-nlp-service'})


@app.route('/parse-resume', methods=['POST'])
def parse_resume():
    """
    Parse an uploaded PDF resume.
    Expects multipart form data with a 'file' field containing the PDF.
    Returns extracted skills, experience, education, and summary.
    """
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        if not file.filename.lower().endswith('.pdf'):
            return jsonify({'error': 'Only PDF files are supported'}), 400

        # Save file temporarily
        filepath = os.path.join(UPLOAD_FOLDER, file.filename)
        file.save(filepath)

        # Parse the resume
        result = parse_resume_file(filepath)

        # Clean up temp file
        try:
            os.remove(filepath)
        except OSError:
            pass

        return jsonify(result)

    except Exception as e:
        print(f"Error parsing resume: {str(e)}")
        return jsonify({'error': f'Failed to parse resume: {str(e)}'}), 500


@app.route('/match-job', methods=['POST'])
def match_job():
    """
    Match a resume against a job description.
    Expects JSON with 'resume' and 'job' objects.
    Returns match score, missing skills, and recommendations.
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400

        resume_data = data.get('resume', {})
        job_data = data.get('job', {})

        if not resume_data or not job_data:
            return jsonify({'error': 'Both resume and job data are required'}), 400

        result = match_resume_to_job(resume_data, job_data)
        return jsonify(result)

    except Exception as e:
        print(f"Error matching job: {str(e)}")
        return jsonify({'error': f'Failed to match job: {str(e)}'}), 500


if __name__ == '__main__':
    print("\n[OK] Python NLP Service starting on http://localhost:8000\n")
    app.run(host='0.0.0.0', port=8000, debug=True)
