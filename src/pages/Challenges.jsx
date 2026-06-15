import useStore from '../useStore';

const CHALLENGES = [
  {
    id: 'meatless-week',
    title: 'Meatless Week',
    description: 'Log 0 beef meals for 7 days',
    emoji: '🥗',
    badge: '🏅',
  },
  {
    id: 'green-commuter',
    title: 'Green Commuter',
    description: 'Use bus/train/bicycle for 5 trips',
    emoji: '🚌',
    badge: '🏅',
  },
  {
    id: 'energy-saver',
    title: 'Energy Saver',
    description: 'Keep energy logs under 5kg CO₂ this week',
    emoji: '⚡',
    badge: '🏅',
  },
];

export default function Challenges() {
  const joinedChallenges = useStore((s) => s.joinedChallenges);
  const toggleChallenge = useStore((s) => s.toggleChallenge);
  const weekActivities = useStore((s) => s.getThisWeekActivities());

  const getProgress = (challengeId) => {
    switch (challengeId) {
      case 'meatless-week': {
        // Count days this week without beef
        const daysWithBeef = new Set(
          weekActivities
            .filter(a => a.subtype === 'beef')
            .map(a => a.date)
        );
        const today = new Date();
        const dayOfWeek = today.getDay(); // 0=Sun
        const totalDays = dayOfWeek + 1;
        const meatlessDays = totalDays - daysWithBeef.size;
        return { current: meatlessDays, target: 7, label: `${meatlessDays}/7 meatless days` };
      }
      case 'green-commuter': {
        const greenTrips = weekActivities.filter(
          a => a.category === 'Transport' && ['bus', 'train', 'bicycle'].includes(a.subtype)
        ).length;
        return { current: Math.min(greenTrips, 5), target: 5, label: `${Math.min(greenTrips, 5)}/5 green trips` };
      }
      case 'energy-saver': {
        const energyCo2 = weekActivities
          .filter(a => a.category === 'Energy')
          .reduce((sum, a) => sum + a.co2, 0);
        const remaining = Math.max(0, 5 - energyCo2);
        const progress = Math.max(0, Math.min(5, 5 - energyCo2));
        return {
          current: parseFloat(progress.toFixed(1)),
          target: 5,
          label: `${energyCo2.toFixed(1)}/5.0 kg CO₂ used`,
        };
      }
      default:
        return { current: 0, target: 1, label: '' };
    }
  };

  return (
    <div className="page-content">
      <h2 className="page-title">Challenges</h2>

      <div className="challenges-grid">
        {CHALLENGES.map((challenge) => {
          const isJoined = joinedChallenges.includes(challenge.id);
          const progress = getProgress(challenge.id);
          const percent = Math.min(100, (progress.current / progress.target) * 100);
          const isComplete = percent >= 100;

          return (
            <div key={challenge.id} className="card challenge-card">
              <div className="challenge-header">
                <span className="challenge-emoji">{challenge.emoji}</span>
                <div className="challenge-info">
                  <h3 className="challenge-title">
                    {challenge.title}
                    {isComplete && <span className="challenge-badge">{challenge.badge}</span>}
                  </h3>
                  <p className="challenge-desc">{challenge.description}</p>
                </div>
              </div>

              <div className="progress-section">
                <div className="progress-bar-container">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: isComplete ? '#2D6A4F' : '#52B788',
                    }}
                  />
                </div>
                <div className="progress-label">{progress.label}</div>
              </div>

              <button
                className={`challenge-btn ${isJoined ? 'challenge-btn-joined' : ''}`}
                onClick={() => toggleChallenge(challenge.id)}
              >
                {isJoined ? 'Joined ✓' : 'Join Challenge'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
