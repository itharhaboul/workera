import { useEffect, useState } from 'react';
import { getAttachmentsRequest, createAttachmentRequest } from '../../../services/attachmentApi';
import type { Attachment } from '../../../type/attachment';
import styles from './dashboard.module.css';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo : même limite que le backend (confort seulement)

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Props = {
  taskId: string;
};

export default function TaskAttachments({ taskId }: Props) {
  const [open, setOpen] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // On charge la liste seulement quand on déplie la section
  useEffect(() => {
    if (!open) return;
    setError('');
    getAttachmentsRequest(taskId).then(setAttachments).catch((err) => setError(err.message));
  }, [open, taskId]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;            // on le garde : après un "await", e.target n'est plus fiable
    const file = input.files?.[0];
    if (!file) return;

    setError('');
    // vérification rapide pour l'utilisateur ; la vraie protection reste dans le backend
    if (file.size > MAX_FILE_SIZE) {
      setError('File must be at most 5 MB');
      input.value = '';
      return;
    }

    setUploading(true);
    try {
      const newAttachment = await createAttachmentRequest(taskId, file);
      setAttachments([...attachments, newAttachment]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
      input.value = ''; // permet de choisir le même fichier une 2e fois
    }
  }

  return (
    <div className={styles.attachments}>
      <button type="button" className={styles.linkButton} onClick={() => setOpen(!open)}>
        {open ? 'Hide attachments' : 'Attachments'}
      </button>

      {open && (
        <>
          <ul className={styles.attachmentList}>
            {attachments.map((a) => (
              <li key={a.id} className={styles.attachmentItem}>
                <strong>{a.fileName}</strong> — {formatSize(a.size)} — {a.user.username},{' '}
                {new Date(a.createdAt).toLocaleString()}
              </li>
            ))}
          </ul>

          <input
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.txt,.docx"
            onChange={handleFileChange}
            disabled={uploading}
            className={styles.fileInput}
          />
          {uploading && <p>Uploading...</p>}
          {error && <p className={styles.commentError}>{error}</p>}
        </>
      )}
    </div>
  );
}