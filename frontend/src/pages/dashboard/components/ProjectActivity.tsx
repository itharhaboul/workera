import { useEffect, useState } from 'react';
import { getActivityRequest } from '../../../services/activityApi';
import type { Activity } from '../../../type/activity';
import styles from './dashboard.module.css';

type Props = {
  projectId: string;
};

export default function ProjectActivity({ projectId }: Props) {
  const [open, setOpen] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0); // on l'augmente pour forcer un rechargement (bouton Refresh)

  // On charge le journal seulement quand la section est ouverte,
  // et on le recharge si on change de projet ou si on clique sur Refresh
  useEffect(() => {
    if (!open) return;
    let cancelled = false; // ignore une réponse lente arrivée après une plus récente
    setLoading(true);
    setError('');
    getActivityRequest(projectId, 50)
      .then((result) => {
        if (!cancelled) setActivities(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, projectId, reloadKey]);

  return (
    <div>
      <button type="button" className={styles.linkButton} onClick={() => setOpen(!open)}>
        {open ? 'Hide activity' : 'Show activity'}
      </button>

      {open && (
        <>
          <button type="button" className={styles.cancelButton} onClick={() => setReloadKey(reloadKey + 1)}>
            Refresh
          </button>

          {loading && <p>Loading...</p>}
          {error && <p className={styles.commentError}>{error}</p>}
          {!loading && !error && activities.length === 0 && <p>No activity yet</p>}

          <ul className={styles.activityList}>
            {activities.map((a) => (
              <li key={a.id} className={styles.activityItem}>
                <div>{a.description}</div>
                <div className={styles.activityTime}>{new Date(a.createdAt).toLocaleString()}</div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}