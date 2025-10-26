import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Typography,
  Container,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  LinearProgress,
  Chip,
  Stack,
} from '@mui/material';
import { CloudUpload, InsertDriveFile } from '@mui/icons-material';
import { documents } from '../services/api';
import { useNotification } from '../context/NotificationContext';

export default function UploadDocument() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    visibility: 'private',
    tags: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (!formData.title) {
        setFormData(prev => ({
          ...prev,
          title: selectedFile.name.replace(/\.[^/.]+$/, '') // Remove file extension
        }));
      }
      setErrors({});
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      setFile(droppedFile);
      if (!formData.title) {
        setFormData(prev => ({
          ...prev,
          title: droppedFile.name.replace(/\.[^/.]+$/, '')
        }));
      }
      setErrors({});
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!file) {
      newErrors.file = 'Please select a file to upload';
    }
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setUploadProgress(10);

    try {
      // Generate file hash for integrity checking
      const { fileStorage } = await import('../services/fileStorage');
      setUploadProgress(20);
      
      const fileMetadata = await fileStorage.saveFile(file);
      setUploadProgress(40);

      // Prepare form data with the actual file
      const uploadData = {
        file: file, // The actual file
        title: formData.title,
        description: formData.description || '', // Ensure it's not undefined
        visibility: formData.visibility,
        tags: formData.tags || '', // Ensure it's not undefined
        fileName: fileMetadata.fileName,
        filePath: fileMetadata.filePath,
        fileHash: fileMetadata.fileHash,
        mimeType: fileMetadata.type,
        sizeBytes: fileMetadata.size.toString() // Convert to string explicitly
      };

      console.log('Upload data:', {
        ...uploadData,
        file: `File: ${file.name}, Size: ${file.size}`
      });

      setUploadProgress(60);
      
      // Upload to backend
      await documents.upload(uploadData);
      setUploadProgress(100);
      
      showSuccess('Document uploaded successfully!');
      navigate('/profile');
    } catch (err) {
      console.error('Upload error:', err);
      console.error('Error response:', err.response?.data);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to upload document. Please try again.';
      showError(errorMessage);
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="md">
      <Box
        sx={{
          marginTop: 4,
          marginBottom: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography component="h1" variant="h4" gutterBottom fontWeight={600}>
          Upload Document
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Share your notes, papers, and documents with the community
        </Typography>

        <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 2 }}>
          <Box component="form" onSubmit={handleSubmit}>
            {/* Drag and Drop Area */}
            <Box
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              sx={{
                border: `2px dashed ${dragActive ? 'primary.main' : 'grey.300'}`,
                borderRadius: 2,
                p: 4,
                mb: 3,
                textAlign: 'center',
                bgcolor: dragActive ? 'action.hover' : 'background.paper',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'action.hover',
                },
              }}
              onClick={() => document.getElementById('file-input').click()}
            >
              <input
                id="file-input"
                type="file"
                hidden
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
              />
              {file ? (
                <Box>
                  <InsertDriveFile sx={{ fontSize: 60, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h6">{file.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {(file.size / 1024).toFixed(2)} KB
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{ mt: 2 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                  >
                    Change File
                  </Button>
                </Box>
              ) : (
                <Box>
                  <CloudUpload sx={{ fontSize: 60, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Drop your file here or click to browse
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Supported formats: PDF, DOC, DOCX, TXT
                  </Typography>
                </Box>
              )}
            </Box>
            
            {errors.file && (
              <Typography color="error" variant="caption" sx={{ mb: 2, display: 'block' }}>
                {errors.file}
              </Typography>
            )}

            {loading && uploadProgress > 0 && (
              <Box sx={{ mb: 3 }}>
                <LinearProgress variant="determinate" value={uploadProgress} />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                  Uploading... {uploadProgress}%
                </Typography>
              </Box>
            )}

            <TextField
              margin="normal"
              required
              fullWidth
              id="title"
              label="Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              error={!!errors.title}
              helperText={errors.title}
            />

            <TextField
              margin="normal"
              fullWidth
              name="description"
              label="Description"
              id="description"
              multiline
              rows={4}
              value={formData.description}
              onChange={handleChange}
              helperText="Provide a brief description of your document"
            />

            <FormControl fullWidth margin="normal">
              <InputLabel id="visibility-label">Visibility</InputLabel>
              <Select
                labelId="visibility-label"
                id="visibility"
                name="visibility"
                value={formData.visibility}
                label="Visibility"
                onChange={handleChange}
              >
                <MenuItem value="private">
                  <Stack>
                    <Typography>Private</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Only you can see this document
                    </Typography>
                  </Stack>
                </MenuItem>
                <MenuItem value="public">
                  <Stack>
                    <Typography>Public</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Everyone can see this document
                    </Typography>
                  </Stack>
                </MenuItem>
              </Select>
            </FormControl>

            <TextField
              margin="normal"
              fullWidth
              name="tags"
              label="Tags"
              id="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="e.g., math, physics, notes"
              helperText="Separate tags with commas to help others find your document"
            />

            {formData.tags && (
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {formData.tags.split(',').map((tag, index) => (
                  tag.trim() && <Chip key={index} label={tag.trim()} size="small" />
                ))}
              </Box>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 4 }}
              disabled={loading}
              startIcon={<CloudUpload />}
            >
              {loading ? 'Uploading...' : 'Upload Document'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}