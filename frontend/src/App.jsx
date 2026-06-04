import React, { useState } from 'react';
import { ThemeProvider, createTheme, CssBaseline, Container, Typography, Box, AppBar, Toolbar, CircularProgress, Alert } from '@mui/material';
import UploadSection from './components/UploadSection';
import ResultsDashboard from './components/ResultsDashboard';
import { analyzeRoadImage } from './services/api';
import './index.css';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', 
    },
    secondary: {
      main: '#2e7d32', 
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: {
    borderRadius: 8,
  },
});

function App() {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState("");

  const handleImageUpload = async (file) => {
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setLoading(true);
    setError(null);
    setResults(null);
    
    const messages = [
        "Analyzing road image...",
        "Detecting road features...",
        "Identifying hazards...",
        "Generating safety recommendations...",
        "Preparing results..."
    ];
    let msgIndex = 0;
    const interval = setInterval(() => {
        msgIndex = (msgIndex + 1) % messages.length;
        setLoadingMessage(messages[msgIndex]);
    }, 1500);
    setLoadingMessage(messages[0]);

    try {
      const data = await analyzeRoadImage(file);
      setResults(data);
    } catch (err) {
      setError(err.error || "An unexpected error occurred while analyzing the image.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setImagePreview(null);
    setResults(null);
    setError(null);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={0} sx={{ bgcolor: 'white', color: 'primary.main', borderBottom: '1px solid #e0e0e0' }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            Know Your Road
          </Typography>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="md" sx={{ py: 4, minHeight: '90vh' }}>
        {!image && !loading && (
          <Box sx={{ textAlign: 'center', mb: 6, mt: 4 }}>
            <Typography variant="h3" component="h1" gutterBottom fontWeight="bold" color="primary.main">
              Know Your Road
            </Typography>
            <Typography variant="h5" color="text.secondary" gutterBottom>
              Understand the road. Drive safer.
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto', mt: 2, mb: 4 }}>
              Upload or capture a road image and receive AI-powered road analysis, safety guidance, hazard detection, and applicable road rules.
            </Typography>
            <UploadSection onUpload={handleImageUpload} />
          </Box>
        )}

        {loading && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', my: 10 }}>
            <CircularProgress size={60} thickness={4} />
            <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>
              {loadingMessage}
            </Typography>
          </Box>
        )}

        {error && (
          <Box sx={{ mt: 4 }}>
            <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
            <UploadSection onUpload={handleImageUpload} title="Try Another Image" />
          </Box>
        )}

        {results && !loading && (
          <ResultsDashboard 
            results={results} 
            imagePreview={imagePreview} 
            onReset={handleReset} 
          />
        )}
      </Container>
      <Box sx={{ py: 3, textAlign: 'center', bgcolor: 'white', borderTop: '1px solid #e0e0e0' }}>
        <Typography variant="body2" color="text.secondary">
          Know Your Road acts as a privacy-focused public utility. No images or locations are permanently stored.
        </Typography>
      </Box>
    </ThemeProvider>
  );
}

export default App;
