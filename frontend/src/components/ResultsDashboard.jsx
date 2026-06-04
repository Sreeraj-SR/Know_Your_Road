import React, { useState } from 'react';
import { 
  Box, Typography, Grid, Paper, Divider, Button, 
  List, ListItem, ListItemIcon, ListItemText,
  Chip, Card, CardContent
} from '@mui/material';
import {
  Warning, CheckCircle, DirectionsCar, Place,
  Download, Refresh
} from '@mui/icons-material';
import { generatePDF } from '../utils/pdfGenerator';

const RiskBadge = ({ level }) => {
  let color = 'success';
  if (level === 'medium') color = 'warning';
  if (level === 'high') color = 'error';

  return (
    <Chip 
      label={`${level.toUpperCase()} RISK`} 
      color={color} 
      size="small" 
      sx={{ fontWeight: 'bold' }} 
    />
  );
};

const ResultsDashboard = ({ results, imagePreview, onReset }) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadReport = async () => {
    setDownloading(true);
    
    let locationData = null;
    try {
        if ("geolocation" in navigator) {
            locationData = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(
                    (position) => resolve(position.coords),
                    (error) => resolve(null),
                    { timeout: 5000 }
                );
            });
        }
    } catch (e) {
        
    }

    try {
        await generatePDF('report-container', locationData, results);
    } catch (err) {
        console.error("Could not generate PDF", err);
    } finally {
        setDownloading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Analysis Results</Typography>
        <Box className="pdf-hidden">
          <Button startIcon={<Refresh />} onClick={onReset} sx={{ mr: 2 }}>
            New Image
          </Button>
          <Button 
            variant="contained" 
            startIcon={<Download />} 
            onClick={handleDownloadReport}
            disabled={downloading}
          >
            {downloading ? "Generating..." : "Download Report"}
          </Button>
        </Box>
      </Box>

      <Paper id="report-container" elevation={2} sx={{ p: { xs: 2, md: 4 }, borderRadius: 2 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={5}>
            <Box sx={{ borderRadius: 2, overflow: 'hidden', mb: 3 }}>
              <img src={imagePreview} alt="Analyzed road" style={{ width: '100%', height: 'auto', display: 'block' }} />
            </Box>
            
            <Card variant="outlined" sx={{ mb: 3, bgcolor: '#f0f7ff', borderColor: '#bbdefb' }}>
              <CardContent>
                <Typography variant="h6" color="primary.main" gutterBottom>
                  Road Classification
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body1"><strong>Type:</strong></Typography>
                  <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                    {results.road_type.replace('_', ' ')}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body1"><strong>Confidence:</strong></Typography>
                  <Typography variant="body1">{results.confidence}%</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body1"><strong>Environment:</strong></Typography>
                  <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                    {results.environment.replace('_', ' ')}
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Characteristics & Features
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
              {results.road_characteristics.map((char, idx) => (
                <Chip key={`char-${idx}`} label={char} size="small" variant="outlined" />
              ))}
              {results.road_features.map((feat, idx) => (
                <Chip key={`feat-${idx}`} label={feat} size="small" color="primary" variant="outlined" />
              ))}
            </Box>
          </Grid>

          <Grid item xs={12} md={7}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Typography variant="h6">Risk Assessment</Typography>
              <RiskBadge level={results.risk_level} />
            </Box>
            
            <Typography variant="body1" paragraph>
              {results.summary}
            </Typography>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom color="error.main" sx={{ display: 'flex', alignItems: 'center' }}>
              <Warning sx={{ mr: 1 }} /> Detected Hazards
            </Typography>
            {results.hazards && results.hazards.length > 0 ? (
              <Grid container spacing={2} sx={{ mb: 4 }}>
                {results.hazards.map((hazard, idx) => (
                  <Grid item xs={12} sm={6} key={idx}>
                    <Card variant="outlined" sx={{ borderLeft: '4px solid #d32f2f' }}>
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Typography variant="subtitle2" fontWeight="bold" sx={{ textTransform: 'capitalize' }}>
                          {hazard.replace(/_/g, ' ')}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Typography variant="body2" color="text.secondary" paragraph>
                No significant hazards detected.
              </Typography>
            )}

            <Typography variant="h6" gutterBottom color="success.main" sx={{ display: 'flex', alignItems: 'center' }}>
              <CheckCircle sx={{ mr: 1 }} /> Applicable Rules
            </Typography>
            <List dense sx={{ mb: 2 }}>
              {results.rules && results.rules.length > 0 ? results.rules.map((rule, idx) => (
                <ListItem key={idx} sx={{ px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <DirectionsCar color="success" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={rule} />
                </ListItem>
              )) : (
                <ListItem sx={{ px: 0 }}>
                  <ListItemText primary="Drive safely according to standard traffic regulations." />
                </ListItem>
              )}
            </List>

            <Typography variant="h6" gutterBottom color="primary.main" sx={{ display: 'flex', alignItems: 'center', mt: 3 }}>
              <Place sx={{ mr: 1 }} /> Safety Recommendations
            </Typography>
            <List dense>
              {results.recommendations && results.recommendations.length > 0 ? results.recommendations.map((rec, idx) => (
                <ListItem key={idx} sx={{ px: 0 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#1976d2' }} />
                  </ListItemIcon>
                  <ListItemText primary={rec} />
                </ListItem>
              )) : (
                <ListItem sx={{ px: 0 }}>
                  <ListItemText primary="Maintain safe speed and distance." />
                </ListItem>
              )}
            </List>

          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default ResultsDashboard;
