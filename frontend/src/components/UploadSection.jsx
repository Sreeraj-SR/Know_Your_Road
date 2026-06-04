import React, { useRef, useState } from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';
import { CloudUpload, PhotoCamera } from '@mui/icons-material';

const UploadSection = ({ onUpload, title }) => {
  const fileInputRef = useRef();
  const cameraInputRef = useRef();
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <Paper 
      elevation={0}
      sx={{
        p: 4, 
        border: '2px dashed',
        borderColor: dragActive ? 'primary.main' : 'grey.300',
        bgcolor: dragActive ? 'action.hover' : 'white',
        borderRadius: 2,
        transition: 'all 0.2s ease'
      }}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept="image/jpeg, image/png, image/webp"
        style={{ display: 'none' }}
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      <input
        type="file"
        accept="image/jpeg, image/png, image/webp"
        capture="environment"
        style={{ display: 'none' }}
        ref={cameraInputRef}
        onChange={handleFileChange}
      />
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center' }}>
        <CloudUpload sx={{ fontSize: 60, color: 'primary.main', opacity: 0.8 }} />
        <Typography variant="h6" fontWeight="500">
          {title || "Upload or capture an image"}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Supported formats: JPG, PNG, WEBP (Max: 10MB)
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button 
            variant="contained" 
            size="large"
            startIcon={<CloudUpload />}
            onClick={() => fileInputRef.current?.click()}
            sx={{ px: 4, py: 1.5, borderRadius: 2 }}
          >
            Upload Image
          </Button>
          <Button 
            variant="outlined" 
            size="large"
            startIcon={<PhotoCamera />}
            onClick={() => cameraInputRef.current?.click()}
            sx={{ px: 4, py: 1.5, borderRadius: 2 }}
          >
            Take Photo
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default UploadSection;
