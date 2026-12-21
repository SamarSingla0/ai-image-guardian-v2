import React, { useRef, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { FaCloudUploadAlt } from 'react-icons/fa';
import './Dashboard.css';

const Dashboard = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Choose an image before uploading.');
      return;
    }
    setError('');

    setLoading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      await api.post('upload/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate('/gallery');
    } catch (error) {
      console.error(error);
      setError(error.response?.data?.detail || 'Upload or moderation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBoxClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0];
    if (selected) {
      if (!selected.type.startsWith('image/')) {
        setError('Choose a valid image file.');
        event.target.value = '';
        return;
      }
      if (selected.size > 10 * 1024 * 1024) {
        setError('Image must be 10 MB or smaller.');
        event.target.value = '';
        return;
      }
      setError('');
      setFile(selected);
    }
  };

  return (
    <div className="container">
      <div className="dashboard-card">
        <h1>Analyze Image</h1>
        <p>Upload an image to detect sensitive content using AI.</p>

        <div className="upload-area" onClick={handleBoxClick}>
          <FaCloudUploadAlt size={50} color="var(--sky-gray)" />
          <p className="upload-hint">
            Click anywhere in this box to choose a file
          </p>
          {file && (
            <p className="selected-file">
              Selected: <strong>{file.name}</strong>
            </p>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="file-input"
          />
        </div>

        {error && <p role="alert" className="upload-error">{error}</p>}

        <button
          onClick={handleUpload}
          disabled={loading}
          className="btn-primary upload-button"
        >
          {loading ? 'AI is analyzing…' : 'Upload & Check Safety'}
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
