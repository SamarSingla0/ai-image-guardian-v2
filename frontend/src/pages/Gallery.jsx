import React, { useEffect, useState } from 'react';
import api from '../api';
import ImageCard from '../components/ImageCard';
import './Gallery.css';

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await api.get('gallery/');
        setImages(response.data);
      } catch (error) {
        console.error("Error fetching gallery", error);
        setError('Could not load your gallery. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, []);

  return (
    <div className="container">
      <h2>Your Gallery</h2>
      {loading ? <p>Loading your images…</p> : error ? <p role="alert">{error}</p> : images.length === 0 ? (
        <p>No images uploaded yet.</p>
      ) : (
        <div className="gallery-grid">
          {images.map((img) => (
            <ImageCard key={img.id} image={img} />
          ))}
        </div>
      )}
    </div>
  );
};
export default Gallery;
