import { useEffect, useState } from 'react';
import { api } from './services/api';
import styles from './App.module.css';

export default function App() {
  const [apiStatus, setApiStatus] = useState('Checking API...');

  useEffect(() => {
    let active = true;

    api
      .get('/health')
      .then((res) => {
        if (active) setApiStatus(`API status: ${res.status}`);
      })
      .catch(() => {
        if (active) setApiStatus('API offline');
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className={styles.container}>
      <section className={styles.card}>
        <h1 className={styles.title}>MERN Starter</h1>
        <p className={styles.subtitle}>Clean slate. Ready to build.</p>
        <p className={styles.status}>{apiStatus}</p>
      </section>
    </main>
  );
}
