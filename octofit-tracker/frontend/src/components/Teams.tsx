import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = {
  name: string;
  members?: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch(() => setError('Unable to load teams.'));
  }, []);

  return (
    <section>
      <h2>Teams</h2>
      {error && <p role="alert">{error}</p>}
      {!error && teams === null && <p role="status">Loading teams...</p>}
      {!error && teams?.length === 0 && <p>No teams available.</p>}
      {!error && teams && teams.length > 0 && (
        <ul>
          {teams.map((team) => (
            <li key={team.name}>
              {team.name}
              {team.members && team.members.length > 0 && ` - ${team.members.join(', ')}`}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
