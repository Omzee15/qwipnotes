import React from 'react';
import { Grid, Card, CardContent, Skeleton, Box } from '@mui/material';

export const DocumentCardSkeleton = () => {
  return (
    <Card>
      <CardContent>
        <Skeleton variant="text" width="80%" height={32} />
        <Skeleton variant="text" width="100%" height={20} sx={{ mt: 1 }} />
        <Skeleton variant="text" width="100%" height={20} />
        <Skeleton variant="text" width="60%" height={16} sx={{ mt: 1 }} />
        <Skeleton variant="text" width="50%" height={16} />
      </CardContent>
      <Box sx={{ p: 1, display: 'flex', gap: 1 }}>
        <Skeleton variant="rectangular" width={80} height={36} />
        <Skeleton variant="rectangular" width={100} height={36} />
      </Box>
    </Card>
  );
};

export const FeedSkeleton = () => {
  return (
    <Grid container spacing={3}>
      {[1, 2, 3, 4, 5, 6].map((index) => (
        <Grid item xs={12} sm={6} md={4} key={index}>
          <DocumentCardSkeleton />
        </Grid>
      ))}
    </Grid>
  );
};

export const ProfileSkeleton = () => {
  return (
    <Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
        <Skeleton variant="circular" width={100} height={100} />
        <Skeleton variant="text" width={200} height={32} sx={{ mt: 2 }} />
        <Skeleton variant="text" width={150} height={24} />
        <Skeleton variant="text" width="80%" height={20} sx={{ mt: 1 }} />
        <Skeleton variant="rectangular" width={120} height={36} sx={{ mt: 2 }} />
      </Box>
    </Box>
  );
};

export default FeedSkeleton;
