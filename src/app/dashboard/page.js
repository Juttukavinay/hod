'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const userFromStorage = localStorage.getItem('user');
    if (!userFromStorage) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userFromStorage));
    
    // Fetch tasks and stats
    const fetchData = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        
        // Fetch tasks
        const tasksRes = await fetch(`${apiUrl}/api/tasks/all`);
        const tasksData = await tasksRes.json();
        setTasks(tasksData.slice(0, 10)); // Show 10 most recent
        
        // Fetch stats
        const statsRes = await fetch(`${apiUrl}/api/tasks/stats/overview`);
        const statsData = await statsRes.json();
        setStats(statsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Completed': return '#28a745';
      case 'In Progress': return '#ffc107';
      case 'Pending': return '#6c757d';
      case 'On Hold': return '#e83e8c';
      default: return '#6c757d';
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'Critical': return '#dc3545';
      case 'High': return '#fd7e14';
      case 'Medium': return '#ffc107';
      case 'Low': return '#28a745';
      default: return '#6c757d';
    }
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <div style={styles.container}>
      <nav style={styles.navbar}>
        <h1 style={styles.logo}>HOD Dashboard</h1>
        <div style={styles.userInfo}>
          <span style={styles.userName}>{user?.name}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </nav>

      <div style={styles.content}>
        <div style={styles.card}>
          <h2>Welcome, {user?.name}!</h2>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> {user?.role}</p>
          <p><strong>Department:</strong> {user?.department}</p>
        </div>

        {stats && (
          <div style={styles.statsContainer}>
            <div style={styles.statCard}>
              <h3>Total Tasks</h3>
              <p style={styles.statNumber}>{stats.total}</p>
            </div>
            <div style={styles.statCard}>
              <h3>Completed</h3>
              <p style={styles.statNumber}>{stats.completed}</p>
            </div>
            <div style={styles.statCard}>
              <h3>In Progress</h3>
              <p style={styles.statNumber}>{stats.inProgress}</p>
            </div>
            <div style={styles.statCard}>
              <h3>Pending</h3>
              <p style={styles.statNumber}>{stats.pending}</p>
            </div>
            <div style={styles.statCard}>
              <h3>On Hold</h3>
              <p style={styles.statNumber}>{stats.onHold}</p>
            </div>
          </div>
        )}

        {tasks.length > 0 && (
          <div style={styles.tasksSection}>
            <h3>Recent Tasks</h3>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Assigned To</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id}>
                    <td>{task.title}</td>
                    <td>{task.assignedTo}</td>
                    <td>{task.department}</td>
                    <td>
                      <span style={{
                        backgroundColor: getStatusColor(task.status),
                        color: 'white',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        fontSize: '12px',
                      }}>
                        {task.status}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        backgroundColor: getPriorityColor(task.priority),
                        color: 'white',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        fontSize: '12px',
                      }}>
                        {task.priority}
                      </span>
                    </td>
                    <td>
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  navbar: {
    backgroundColor: '#007bff',
    color: 'white',
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  userName: {
    fontSize: '14px',
  },
  logoutBtn: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '8px 15px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  content: {
    padding: '30px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  card: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '30px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  statsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center',
  },
  statNumber: {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#007bff',
    marginTop: '10px',
  },
  tasksSection: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    marginTop: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '15px',
  },
};
