import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Avatar,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  Divider,
  Stack,
  Paper,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  CloudUpload as CloudUploadIcon,
  Description as DocumentIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { users, documents } from '../services/api';
import { ProfileSkeleton } from './LoadingSkeleton';

export default function Profile() {
  const { user, login } = useAuth();
  const { showSuccess, showError } = useNotification();
  const [userDocuments, setUserDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editData, setEditData] = useState({
    displayName: user?.display_name || '',
    bio: user?.bio || '',
    field: user?.field || '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  useEffect(() => {
    loadUserDocuments();
  }, [user]);

  const loadUserDocuments = async () => {
    try {
      setLoading(true);
      const response = await users.getUserDocuments(user.uuid);
      setUserDocuments(response.data.documents || []);
    } catch (error) {
      showError('Failed to load documents');
      console.error('Failed to load documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    setEditData({
      displayName: user?.display_name || '',
      bio: user?.bio || '',
      field: user?.field || '',
    });
    setEditDialogOpen(true);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCloseEdit = () => {
    setEditDialogOpen(false);
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  const handleSaveProfile = async () => {
    try {
      const response = await users.updateProfile(editData);
      login({ ...user, ...response.data.user }, localStorage.getItem('token'));

      if (avatarFile) {
        const avatarResponse = await users.uploadAvatar(avatarFile);
        login(
          { ...user, avatar_path: avatarResponse.data.avatar_path },
          localStorage.getItem('token')
        );
      }

      showSuccess('Profile updated successfully!');
      setEditDialogOpen(false);
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (error) {
      showError('Failed to update profile');
      console.error('Failed to update profile:', error);
    }
  };

  const handleDeleteDocument = async (uuid, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await documents.deleteDocument(uuid);
        showSuccess('Document deleted successfully');
        loadUserDocuments();
      } catch (error) {
        showError('Failed to delete document');
        console.error('Failed to delete document:', error);
      }
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {loading ? (
        <ProfileSkeleton />
      ) : (
        <Grid container spacing={4}>
          {/* Profile Section */}
          <Grid item xs={12} md={4}>
            <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <Avatar
                  src={
                    user.avatar_path
                      ? `http://localhost:8086${user.avatar_path}`
                      : undefined
                  }
                  sx={{ width: 120, height: 120, mb: 2 }}
                />
                <Typography variant="h5" gutterBottom fontWeight={600}>
                  {user.display_name || user.username}
                </Typography>
                <Typography color="text.secondary" gutterBottom>
                  @{user.username}
                </Typography>
                
                <Divider sx={{ width: '100%', my: 2 }} />
                
                {user.field && (
                  <Box sx={{ width: '100%', mb: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Field
                    </Typography>
                    <Typography variant="body2">{user.field}</Typography>
                  </Box>
                )}
                
                {user.bio && (
                  <Box sx={{ width: '100%', mb: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Bio
                    </Typography>
                    <Typography variant="body2" paragraph sx={{ mt: 0.5 }}>
                      {user.bio}
                    </Typography>
                  </Box>
                )}
                
                <Box sx={{ width: '100%', mb: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Statistics
                  </Typography>
                  <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        {userDocuments.length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Documents
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
                
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<EditIcon />}
                  onClick={handleEditProfile}
                  sx={{ mt: 2 }}
                >
                  Edit Profile
                </Button>
              </Box>
            </Paper>
          </Grid>

          {/* Documents Section */}
          <Grid item xs={12} md={8}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" fontWeight={600}>
                My Documents ({userDocuments.length})
              </Typography>
              <Button
                variant="contained"
                startIcon={<CloudUploadIcon />}
                href="/upload"
              >
                Upload New
              </Button>
            </Box>
            
            {userDocuments.length === 0 ? (
              <Paper elevation={2} sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
                <DocumentIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No documents yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Start by uploading your first document
                </Typography>
                <Button variant="contained" href="/upload" startIcon={<CloudUploadIcon />}>
                  Upload Document
                </Button>
              </Paper>
            ) : (
              <Grid container spacing={2}>
                {userDocuments.map((doc) => (
                  <Grid item xs={12} key={doc.uuid}>
                    <Card elevation={2} sx={{ borderRadius: 2 }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="h6" gutterBottom>
                              {doc.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" paragraph>
                              {doc.description || 'No description provided'}
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 1 }}>
                              <Chip
                                label={doc.visibility === 'public' ? 'Public' : 'Private'}
                                size="small"
                                color={doc.visibility === 'public' ? 'success' : 'default'}
                              />
                              {doc.mime_type && (
                                <Chip label={doc.mime_type} size="small" variant="outlined" />
                              )}
                              {doc.size_bytes && (
                                <Chip 
                                  label={`${(doc.size_bytes / 1024).toFixed(2)} KB`} 
                                  size="small" 
                                  variant="outlined" 
                                />
                              )}
                            </Stack>
                            {doc.tags && (
                              <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                {doc.tags.split(',').map((tag, index) => (
                                  <Chip key={index} label={tag.trim()} size="small" />
                                ))}
                              </Box>
                            )}
                          </Box>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteDocument(doc.uuid, doc.title)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Grid>
        </Grid>
      )}

      {/* Edit Profile Dialog */}
      <Dialog open={editDialogOpen} onClose={handleCloseEdit} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', mb: 3, mt: 2 }}>
            <Avatar
              src={avatarPreview || (user.avatar_path ? `http://localhost:8086${user.avatar_path}` : undefined)}
              sx={{ width: 100, height: 100, margin: '0 auto', mb: 2 }}
            />
            <Button
              variant="outlined"
              component="label"
              startIcon={<CloudUploadIcon />}
            >
              {avatarFile ? 'Change Avatar' : 'Upload Avatar'}
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleAvatarChange}
              />
            </Button>
          </Box>

          <TextField
            fullWidth
            label="Display Name"
            value={editData.displayName}
            onChange={(e) =>
              setEditData({ ...editData, displayName: e.target.value })
            }
            margin="normal"
          />
          <TextField
            fullWidth
            label="Field of Study/Work"
            value={editData.field}
            onChange={(e) => setEditData({ ...editData, field: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Bio"
            value={editData.bio}
            onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
            margin="normal"
            multiline
            rows={4}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseEdit}>Cancel</Button>
          <Button onClick={handleSaveProfile} variant="contained">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}