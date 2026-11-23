import { AppShell } from '@/components/AppShell';
import { Cursor } from '@/components/Cursor';
import { WorkEditorial } from '@/components/WorkEditorial';
import styles from '@/components/WorkEditorial.module.css';

export function WorkIndex() {
  return (
    <AppShell heroTone="dark">
      <div className={styles.page}>
        <WorkEditorial />
      </div>
      <Cursor />
    </AppShell>
  );
}
