import { useEffect, useState } from 'react';
import { getCommentsRequest, createCommentRequest, deleteCommentRequest } from '../../../services/commentApi';
import type { Comment } from '../../../type/comment';
import styles from './dashboard.module.css';

type Props = {
  taskId: string;
  currentUserId: string; // qui est connecté
  isManager: boolean;    // OWNER ou ADMIN du projet
};

export default function TaskComments({ taskId, currentUserId, isManager }: Props) {
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  // On charge les commentaires seulement quand on déplie la section
  useEffect(() => {
    if (!open) return;
    setError('');
    getCommentsRequest(taskId).then(setComments).catch((err) => setError(err.message));
  }, [open, taskId]);

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const newComment = await createCommentRequest(taskId, content);
      setComments([...comments, newComment]);
      setContent('');
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handleDeleteComment(commentId: string) {
    setError('');
    try {
      await deleteCommentRequest(commentId);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div className={styles.comments}>
      <button type="button" className={styles.linkButton} onClick={() => setOpen(!open)}>
        {open ? 'Hide comments' : 'Comments'}
      </button>

      {open && (
        <>
          <ul className={styles.commentList}>
            {comments.map((c) => (
              <li key={c.id} className={styles.commentItem}>
                <div className={styles.commentMeta}>
                  <strong>{c.user.username}</strong> — {new Date(c.createdAt).toLocaleString()}
                  {/* même règle que le backend : l'auteur, ou un OWNER / ADMIN */}
                  {(isManager || c.userId === currentUserId) && (
                    <button type="button" className={styles.commentDelete} onClick={() => handleDeleteComment(c.id)}>
                      Delete
                    </button>
                  )}
                </div>
                <div>{c.content}</div>
              </li>
            ))}
          </ul>

          <form onSubmit={handleAddComment} className={styles.form}>
            <input
              placeholder="Write a comment..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={1000}
              className={styles.input}
              required
            />
            <button type="submit" className={styles.button}>Add comment</button>
          </form>

          {error && <p className={styles.commentError}>{error}</p>}
        </>
      )}
    </div>
  );
}