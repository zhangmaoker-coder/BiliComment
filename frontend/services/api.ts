// src/services/api.ts
import axios from 'axios';

const API_BASE = 'http://localhost:5000';

export interface AnalysisResult {
  metrics: {
    totalComments: number;
    totalCommentLen: number;
    avgLikes: string;
    totalLikes: number;
    multiParticipationUsers: number;
    avgCommentLen: string;
    participationRate: string;
  };
  charts: {
    wordCloud: { name: string; value: number }[];
    userCommentTop: { userId: string; count: number }[];
    replyTop: { nickname: string; count: number }[];
    location: { name: string; value: number }[];
    commentLenTop: { nickname: string; len: number }[];
    timeDistribution: { name: string; value: number }[];
    levelDistribution: { name: string; value: number }[];
    sexDistribution: { name: string; value: number }[];
    likeTop: { nickname: string; likes: number }[];
  };
}

export const analyzeFile = async (file: File): Promise<AnalysisResult> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios.post(`${API_BASE}/api/analyze`, formData);
  return response.data;
};