import { useEffect, useState } from 'react';
import {
  FaCommentDots,
  FaHeadset,
  FaPhone,
  FaSearch,
  FaUser,
  FaVideo,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import CounsellorCard from '../../components/counsellor/CounsellorCard';
import axiosInstance from '../../utils/axiosInstance';
import styles from './ApprovedCounsellors.module.css';

const ApprovedCounsellors = () => {
  const [counsellors, setCounsellors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [appointmentType, setAppointmentType] = useState('Video Call');

  useEffect(() => {
    const fetchCounsellors = async () => {
      try {
        const response = await axiosInstance.get('/content/counsellors', { silent: true });
        setCounsellors(response.data.counsellors || []);
      } catch (err) {
        setError('Unable to load approved counsellors right now.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCounsellors();
  }, []);

  const types = [
    { label: 'Video Call', icon: <FaVideo /> },
    { label: 'Audio Call', icon: <FaPhone /> },
    { label: 'Direct Chat', icon: <FaCommentDots /> },
    { label: 'In-Person', icon: <FaUser /> },
  ];

  const normalizeText = (value) =>
    Array.isArray(value) ? value.join(' ').toLowerCase() : String(value || '').toLowerCase();

  return (
    <div className={styles.pageContainer}>
      <div className={styles.dashboardLayout}>
        {/* Main Content Area */}
        <div className={styles.mainContent}>
          <div className={styles.headerArea}>
            <h1 className={styles.pageTitle}>Find your Specialist</h1>

            <div className={styles.searchBar}>
              <FaSearch className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search by name, specialty, or condition"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Preferred Format</h3>
            <div className={styles.typeButtons}>
              {types.map((type) => (
                <button
                  key={type.label}
                  className={`${styles.typeBtn} ${appointmentType === type.label ? styles.activeTypeBtn : ''}`}
                  onClick={() => setAppointmentType(type.label)}
                >
                  {type.icon} {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Available Professionals</h3>

            {loading ? (
              <p className={styles.status}>Loading professionals...</p>
            ) : error ? (
              <p className={styles.status}>{error}</p>
            ) : counsellors.length === 0 ? (
              <p className={styles.status}>No professionals found.</p>
            ) : (
              <div className={styles.counsellorList}>
                {counsellors
                  .filter((c) => {
                    if (!searchTerm) return true;
                    const searchLower = searchTerm.toLowerCase();
                    return (
                      normalizeText(c.name).includes(searchLower) ||
                      normalizeText(c.specializations).includes(searchLower) ||
                      normalizeText(c.certifications).includes(searchLower) ||
                      normalizeText(c.city).includes(searchLower) ||
                      normalizeText(c.state).includes(searchLower)
                    );
                  })
                  .map((c) => (
                    <CounsellorCard key={c.user_id} counsellor={c} />
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className={styles.sidebar}>
          <div className={styles.widgetBlue}>
            <div className={styles.helpIcon}>
              <FaHeadset />
            </div>
            <h3 className={styles.widgetTitle}>Need Help?</h3>
            <p>Having trouble finding the right specialist?</p>
            <Link to="/contact" className={styles.helpLink}>
              Talk to Support →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApprovedCounsellors;
