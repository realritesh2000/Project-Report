import React, { useEffect, useState } from 'react';
import {
  Container,
  Paper,
  Button,
  Box,
  Typography,
  Alert,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import useVoiceRecognition from '../hooks/useVoiceRecognition';

const InterviewSimulationPage = () => {
  const {
    isListening,
    transcript,
    confidence,
    isSupported,
    error,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceRecognition();

  const [questions] = useState([
    'Tell me about yourself',
    'What are your strengths?',
    'Tell me about a challenging project you worked on',
    'Why do you want to work for our company?',
    'What are your career goals?',
  ]);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  if (!isSupported) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">
          Speech Recognition is not supported in your browser. Please use Chrome, Edge, or Safari.
        </Alert>
      </Container>
    );
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setAnswers((prev) => ({
        ...prev,
        [currentQuestionIndex]: transcript,
      }));
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      resetTranscript();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setAnswers((prev) => ({
        ...prev,
        [currentQuestionIndex]: transcript,
      }));
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Interview Simulation
      </Typography>

      <Grid container spacing={3}>
        {/* Question Panel */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Question {currentQuestionIndex + 1} / {questions.length}
            </Typography>
            <Typography variant="h6" sx={{ mb: 3, fontStyle: 'italic' }}>
              "{questions[currentQuestionIndex]}"
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
              <Button
                variant="contained"
                color={isListening ? 'error' : 'success'}
                startIcon={isListening ? <MicOffIcon /> : <MicIcon />}
                onClick={isListening ? stopListening : startListening}
                fullWidth
              >
                {isListening ? 'Stop Recording' : 'Start Recording'}
              </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {confidence > 0 && (
              <Typography variant="caption" color="textSecondary">
                Confidence: {(confidence * 100).toFixed(1)}%
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Transcript Panel */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Your Answer
            </Typography>
            <Box
              sx={{
                minHeight: 200,
                p: 2,
                backgroundColor: '#f5f5f5',
                borderRadius: 1,
                mb: 2,
                fontFamily: 'monospace',
              }}
            >
              {transcript || 'Click start to begin recording...'}
            </Box>
            <Button
              variant="outlined"
              color="secondary"
              onClick={resetTranscript}
              fullWidth
            >
              Clear Answer
            </Button>
          </Paper>
        </Grid>

        {/* Navigation */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between' }}>
            <Button
              variant="outlined"
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
            >
              Previous
            </Button>

            <Button
              variant="outlined"
              onClick={handleNextQuestion}
              disabled={currentQuestionIndex === questions.length - 1}
            >
              Next
            </Button>

            {currentQuestionIndex === questions.length - 1 && (
              <Button variant="contained" color="success">
                Submit Interview
              </Button>
            )}
          </Box>
        </Grid>

        {/* Summary */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Interview Progress
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {questions.map((_, index) => (
                  <Button
                    key={index}
                    variant={index === currentQuestionIndex ? 'contained' : 'outlined'}
                    size="small"
                    onClick={() => setCurrentQuestionIndex(index)}
                  >
                    Q{index + 1}
                  </Button>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default InterviewSimulationPage;
