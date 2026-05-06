import React, { useEffect, useState } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Card,
  CardContent,
  LinearProgress,
} from '@mui/material';
import { useAuthStore, useAnalyticsStore } from '../context/store';
import { analyticsService } from '../services/apiService';

const DashboardPage = () => {
  const { user } = useAuthStore();
  const { placementReadiness, leaderboard, analytics } = useAnalyticsStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [analyticsRes, readinessRes] = await Promise.all([
          analyticsService.getUserAnalytics(),
          analyticsService.getPlacementReadiness(),
        ]);

        setAnalytics(analyticsRes.data.data);
        setPlacementReadiness(readinessRes.data.data);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome, {user?.firstName}!
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Track your progress and prepare for placements
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Placement Readiness Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Placement Readiness
              </Typography>
              <Typography variant="h3" sx={{ mb: 2 }}>
                {placementReadiness?.placementReadinessScore?.toFixed(1) || 0}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={placementReadiness?.placementReadinessScore || 0}
                sx={{ mb: 1 }}
              />
              <Typography variant="caption" color="textSecondary">
                {placementReadiness?.recommendation}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Overall Accuracy Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Overall Accuracy
              </Typography>
              <Typography variant="h3">
                {analytics?.overallAccuracy?.toFixed(1) || 0}%
              </Typography>
              <Typography variant="caption" color="textSecondary">
                {analytics?.totalQuizzesTaken} quizzes taken
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Streak Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Current Streak
              </Typography>
              <Typography variant="h3">
                {user?.performanceSummary?.currentStreak || 0} days
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Keep it going!
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Total Badges Card */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Badges Earned
              </Typography>
              <Typography variant="h3">
                {user?.badges?.length || 0}
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Badges unlock & achievements
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Topic Performance */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Topic-wise Performance
            </Typography>
            {analytics?.topicWisePerformance && (
              <Box>
                {Object.entries(analytics.topicWisePerformance).map(([topic, score]) => (
                  <Box key={topic} sx={{ mb: 2 }}>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      {topic.charAt(0).toUpperCase() + topic.slice(1)}: {score?.toFixed(1)}%
                    </Typography>
                    <LinearProgress variant="determinate" value={score || 0} />
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography component="a" href="/quizzes" sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}>
                → Take a Quiz
              </Typography>
              <Typography component="a" href="/analytics" sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}>
                → View Analytics
              </Typography>
              <Typography component="a" href="/leaderboard" sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}>
                → Check Leaderboard
              </Typography>
              <Typography component="a" href="/interview-simulation" sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}>
                → Interview Simulation
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DashboardPage;
