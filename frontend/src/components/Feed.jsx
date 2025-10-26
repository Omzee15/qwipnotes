import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Chip,
  IconButton,
  Tooltip,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import {
  Search as SearchIcon,
  FileDownload as FileDownloadIcon,
  Visibility as VisibilityIcon,
  ViewModule as GridViewIcon,
  ViewList as ListViewIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { feed, documents, default as api } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { FeedSkeleton } from './LoadingSkeleton';

export default function Feed() {
  const { showSuccess, showError } = useNotification();
  const [loading, setLoading] = useState(true);
  const [feedItems, setFeedItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  useEffect(() => {
    loadFeed();
  }, []);

  const loadFeed = async () => {
    try {
      const response = await feed.getFeed();
      setFeedItems(response.data.documents || []);
    } catch (err) {
      showError('Failed to load feed');
      console.error('Feed load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    setLoading(true);
    try {
      const response = await feed.search(searchQuery, 'document');
      setSearchResults(response.data.documents || []);
      showSuccess(`Found ${response.data.documents?.length || 0} documents`);
    } catch (err) {
      showError('Failed to search documents');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
  };

  const handleDownload = async (uuid, title) => {
    try {
      // Get file from backend - the backend should serve the actual file
      const response = await documents.getDocumentFile(uuid);
      
      // If the backend returns file data, create a download
      if (response.data) {
        // Check if response is a blob (file data)
        let blob;
        if (response.data instanceof Blob) {
          blob = response.data;
        } else {
          // If it's metadata, we need to construct a download URL
          const { file_path, original_filename, mime_type } = response.data;
          
          // Fetch the actual file from the backend
          const fileResponse = await api.get(file_path, { responseType: 'blob' });
          blob = new Blob([fileResponse.data], { type: mime_type });
        }

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = title;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        showSuccess('Document downloaded successfully');
      }
    } catch (err) {
      console.error('Download error:', err);
      showError('Failed to download document. The file may not be available.');
    }
  };

  const displayItems = searchResults || feedItems || [];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Search Bar */}
      <Box component="form" onSubmit={handleSearch} sx={{ mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search documents by title, description, or tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                {searchQuery && (
                  <Tooltip title="Clear search">
                    <IconButton onClick={handleClearSearch} size="small">
                      <ClearIcon />
                    </IconButton>
                  </Tooltip>
                )}
                <Button type="submit" variant="contained" sx={{ ml: 1 }}>
                  Search
                </Button>
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Header with View Toggle */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h1">
          {searchResults ? `Search Results (${displayItems.length})` : `Feed (${displayItems.length})`}
        </Typography>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(e, newMode) => newMode && setViewMode(newMode)}
          size="small"
        >
          <ToggleButton value="grid">
            <Tooltip title="Grid view">
              <GridViewIcon />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="list">
            <Tooltip title="List view">
              <ListViewIcon />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {loading ? (
        <FeedSkeleton />
      ) : displayItems.length === 0 ? (
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          mt={8}
          textAlign="center"
        >
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {searchQuery ? "No documents found" : "No documents in your feed yet"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {searchQuery 
              ? "Try adjusting your search terms" 
              : "Start by uploading your first document"}
          </Typography>
          {!searchQuery && (
            <Button variant="contained" href="/upload">
              Upload Document
            </Button>
          )}
        </Box>
      ) : (
        <Grid container spacing={3}>
          {displayItems.map((item) => (
            <Grid 
              item 
              xs={12} 
              sm={viewMode === 'grid' ? 6 : 12} 
              md={viewMode === 'grid' ? 4 : 12} 
              key={item.uuid}
            >
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="div" gutterBottom>
                    {item.title}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    color="text.secondary" 
                    sx={{ mb: 2 }}
                    paragraph
                  >
                    {item.description || 'No description available'}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">
                      By: {item.owner?.display_name || item.owner?.username || 'Unknown'}
                    </Typography>
                    {item.mime_type && (
                      <Typography variant="caption" color="text.secondary">
                        Type: {item.mime_type}
                      </Typography>
                    )}
                    {item.size_bytes && (
                      <Typography variant="caption" color="text.secondary">
                        Size: {(item.size_bytes / 1024).toFixed(2)} KB
                      </Typography>
                    )}
                  </Box>
                  {item.tags && (
                    <Box sx={{ mt: 2, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {item.tags.split(',').map((tag, index) => (
                        <Chip 
                          key={index} 
                          label={tag.trim()} 
                          size="small" 
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    startIcon={<VisibilityIcon />}
                    onClick={() => handleDownload(item.uuid, item.title)}
                  >
                    View
                  </Button>
                  <Button
                    size="small"
                    startIcon={<FileDownloadIcon />}
                    onClick={() => handleDownload(item.uuid, item.title)}
                  >
                    Download
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}