import { Link } from 'react-router-dom';
import { FiBriefcase, FiMail, FiPhone, FiMapPin, FiLinkedin, FiTwitter, FiFacebook } from 'react-icons/fi';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              <img src="/logo.png" alt="CareerNest" style={{ width: 120, height: 120, objectFit: 'contain' }} />
            </div>
            <p>India's leading job portal connecting talented professionals with top companies. Find your dream job today.</p>
            <div className="footer-social">
              <a href="#!" aria-label="LinkedIn"><FiLinkedin /></a>
              <a href="#!" aria-label="Twitter"><FiTwitter /></a>
              <a href="#!" aria-label="Facebook"><FiFacebook /></a>
            </div>
          </div>

          <div className="footer-col">
            <h4>For Job Seekers</h4>
            <ul>
              <li><Link to="/jobs">Browse Jobs</Link></li>
              <li><Link to="/register">Create Account</Link></li>
              <li><Link to="/dashboard">My Dashboard</Link></li>
              <li><Link to="/profile">Update Profile</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Job Categories</h4>
            <ul>
              <li><Link to="/jobs?category=Technology">Technology</Link></li>
              <li><Link to="/jobs?category=Marketing">Marketing</Link></li>
              <li><Link to="/jobs?category=Finance">Finance</Link></li>
              <li><Link to="/jobs?category=Design">Design</Link></li>
              <li><Link to="/jobs?category=Healthcare">Healthcare</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact Us</h4>
            <ul className="contact-list">
              <li><FiMapPin /> Dhanbad, Jharkhand, India</li>
              <li><FiPhone /> +91 6206762728</li>
              <li><FiMail /> support@careernest.in</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} CareerNest. All rights reserved.</p>
          <div className="footer-links">
            <a href="#!">Privacy Policy</a>
            <a href="#!">Terms of Service</a>
            <a href="#!">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
