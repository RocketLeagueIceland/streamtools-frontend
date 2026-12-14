import React from 'react';
import styles from './FocusedPlayerBar.module.css';

// Slim stat bar for the player the camera is following:
// name + boost on the left in the team colour, then goals/shots/assists/saves/demos.
const STATS = [
  { key: 'goals', label: 'Goals' },
  { key: 'shots', label: 'Shots' },
  { key: 'assists', label: 'Assists' },
  { key: 'saves', label: 'Saves' },
  { key: 'demos', label: 'Demos' },
];

const truncate = (str, n) => (str.length > n ? str.slice(0, n - 1) : str);

const FocusedPlayerBar = ({ player, team, visible }) => {
  const isBlue = team === 0;
  const boost = Math.max(0, Math.min(100, player.boost || 0));

  return (
    <div className={[styles.Bar, visible ? styles.Visible : styles.Hidden].join(' ')}>
      <div className={[styles.PlayerBlock, isBlue ? styles.Blue : styles.Orange].join(' ')}>
        <div className={styles.PlayerRow}>
          <p className={styles.Name}>{truncate(player.name, 15)}</p>
          <p className={styles.BoostNumber}>{boost}</p>
        </div>
        <div className={styles.BoostTrack}>
          <div className={styles.BoostFill} style={{ width: `${boost}%` }} />
        </div>
      </div>
      <div className={[styles.StatStrip, isBlue ? styles.BlueEdge : styles.OrangeEdge].join(' ')}>
        {STATS.map((s) => (
          <div className={styles.Stat} key={s.key}>
            <span className={styles.StatValue}>{player[s.key] || 0}</span>
            <span className={styles.StatLabel}>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FocusedPlayerBar;
