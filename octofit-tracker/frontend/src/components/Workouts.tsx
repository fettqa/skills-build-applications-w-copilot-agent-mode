import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ suggestions: WorkoutSuggestion[] }>(
      '/api/workouts/suggestions/mona%40example.com',
    )
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions.'));
  }, []);

  return (
    <section>
      <h2>Workout suggestions</h2>
      {error && <p role="alert">{error}</p>}
      {!error && suggestions === null && <p role="status">Loading workout suggestions...</p>}
      {!error && suggestions?.length === 0 && <p>No workout suggestions available.</p>}
      {!error && suggestions && suggestions.length > 0 && (
        <ul>
          {suggestions.map((suggestion) => (
            <li key={suggestion.title}>
              {suggestion.title}
              {suggestion.reason && ` - ${suggestion.reason}`}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
