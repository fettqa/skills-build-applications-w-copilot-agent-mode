import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch(() => setError('Unable to load leaderboard.'));
  }, []);

  return (
    <section>
      <h2>Leaderboard</h2>
      {error && <p role="alert">{error}</p>}
      {!error && leaderboard === null && <p role="status">Loading leaderboard...</p>}
      {!error && leaderboard?.length === 0 && <p>No leaderboard rankings available.</p>}
      {!error && leaderboard && leaderboard.length > 0 && (
        <ol>
          {leaderboard.map((entry) => (
            <li key={entry.teamName}>
              {entry.teamName} - {entry.totalPoints} points
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
