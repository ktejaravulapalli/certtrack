import React, { useState } from 'react';
import './PreOpChecklist.css';

const PreOpChecklist = () => {
    const [formData, setFormData] = useState({
        patientId: '',
        surgeryType: '',
        staffId: '',
        role: 'Nurse',
        patientAge: '',
        timeIn: '',
        timeOut: '',
        signInCheck1: false,
        signInCheck2: false,
        timeOutCheck1: false,
        timeOutCheck2: false,
    });

    const [status, setStatus] = useState('idle'); // idle, submitting, success, error
    const [message, setMessage] = useState('');
    const [aiResult, setAiResult] = useState(null);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('submitting');
        setMessage('');
        setAiResult(null);

        // Construct payload matching backend schema
        const payload = {
            patient_id: formData.patientId,
            surgery_type: formData.surgeryType,
            staff_id: formData.staffId,
            role: formData.role,
            patient_age: formData.patientAge ? parseInt(formData.patientAge) : null,
            time_in: formData.timeIn || null,
            time_out: formData.timeOut || null,
            checklist_data: {
                signInCheck1: formData.signInCheck1,
                signInCheck2: formData.signInCheck2,
                timeOutCheck1: formData.timeOutCheck1,
                timeOutCheck2: formData.timeOutCheck2,
            }
        };

        try {
            const response = await fetch('http://localhost:8000/api/checklists', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                const data = await response.json();
                setStatus('success');
                setMessage(`Checklist saved successfully! ID: ${data.id}`);

                // Process AI Results
                if (data.safety_score !== undefined) {
                    setAiResult({
                        score: data.safety_score,
                        recommendation: data.recommendation,
                        warnings: data.warnings || []
                    });
                }
            } else {
                setStatus('error');
                setMessage('Failed to save checklist. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting checklist:', error);
            setStatus('error');
            setMessage('Network error. Is the server running?');
        }
    };

    const getRiskClass = (score) => {
        if (score < 50) return 'risk-high';
        if (score < 80) return 'risk-medium';
        return 'risk-safe';
    };

    return (
        <div className="pre-op-checklist">
            <h2>CertTrack: Surgical Safety Checklist</h2>
            <form onSubmit={handleSubmit}>
                {/* Patient & Surgery Details */}
                <div className="form-group">
                    <label htmlFor="patientId">Patient ID</label>
                    <input
                        type="text"
                        id="patientId"
                        name="patientId"
                        value={formData.patientId}
                        onChange={handleChange}
                        placeholder="e.g., P-12345"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="surgeryType">Surgery Type</label>
                    <input
                        type="text"
                        id="surgeryType"
                        name="surgeryType"
                        value={formData.surgeryType}
                        onChange={handleChange}
                        placeholder="e.g., Appendectomy"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="patientAge">Patient Age</label>
                    <input
                        type="number"
                        id="patientAge"
                        name="patientAge"
                        value={formData.patientAge}
                        onChange={handleChange}
                        placeholder="e.g., 45"
                    />
                </div>

                {/* Staff Details */}
                <div className="form-group">
                    <label htmlFor="staffId">Staff ID</label>
                    <input
                        type="text"
                        id="staffId"
                        name="staffId"
                        value={formData.staffId}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="role">Role</label>
                    <select id="role" name="role" value={formData.role} onChange={handleChange}>
                        <option value="Nurse">Nurse</option>
                        <option value="Anesthesiologist">Anesthesiologist</option>
                    </select>
                </div>

                {/* Timestamps */}
                <div className="form-group">
                    <label htmlFor="timeIn">Time In (OR Entry)</label>
                    <input
                        type="datetime-local"
                        id="timeIn"
                        name="timeIn"
                        value={formData.timeIn}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="timeOut">Time Out (Surgery End)</label>
                    <input
                        type="datetime-local"
                        id="timeOut"
                        name="timeOut"
                        value={formData.timeOut}
                        onChange={handleChange}
                    />
                </div>

                {/* Checklist Items - Sign In */}
                <div className="section-title">Sign In Phase</div>
                <div className="checklist-item">
                    <label htmlFor="signInCheck1">Patient Identity Verified</label>
                    <input
                        type="checkbox"
                        id="signInCheck1"
                        name="signInCheck1"
                        checked={formData.signInCheck1}
                        onChange={handleChange}
                    />
                </div>
                <div className="checklist-item">
                    <label htmlFor="signInCheck2">Site Marking Confirmed</label>
                    <input
                        type="checkbox"
                        id="signInCheck2"
                        name="signInCheck2"
                        checked={formData.signInCheck2}
                        onChange={handleChange}
                    />
                </div>

                {/* Checklist Items - Time Out */}
                <div className="section-title">Time Out Phase</div>
                <div className="checklist-item">
                    <label htmlFor="timeOutCheck1">All Team Members Introduced</label>
                    <input
                        type="checkbox"
                        id="timeOutCheck1"
                        name="timeOutCheck1"
                        checked={formData.timeOutCheck1}
                        onChange={handleChange}
                    />
                </div>
                <div className="checklist-item">
                    <label htmlFor="timeOutCheck2">Critical Events Reviewed</label>
                    <input
                        type="checkbox"
                        id="timeOutCheck2"
                        name="timeOutCheck2"
                        checked={formData.timeOutCheck2}
                        onChange={handleChange}
                    />
                </div>

                <button type="submit" className="submit-btn" disabled={status === 'submitting'}>
                    {status === 'submitting' ? 'Saving...' : 'Submit Checklist'}
                </button>

                {status !== 'idle' && status !== 'submitting' && (
                    <div className={`status-message ${status}`}>
                        {message}
                    </div>
                )}

                {aiResult && (
                    <div className={`ai-result-box ${getRiskClass(aiResult.score)}`}>
                        <h3>AI Risk Assessment</h3>
                        <div className="result-row">
                            <strong>Safety Score:</strong> {aiResult.score} / 100
                        </div>
                        <div className="result-row">
                            <strong>Recommendation:</strong> {aiResult.recommendation}
                        </div>
                        {aiResult.warnings.length > 0 && (
                            <div className="warnings-section">
                                <strong>Warnings:</strong>
                                <ul>
                                    {aiResult.warnings.map((warn, idx) => (
                                        <li key={idx}>{warn}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </form>
        </div>
    );
};

export default PreOpChecklist;
