import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowRight, Box, Palette, ScanLine, Settings } from "lucide-react";
import { Button } from "../components/Button";
import styles from "./_index.module.css";

export default function LandingPage() {
  return (
    <div className={styles.container}>
      <Helmet>
        <title>3D Dental Model Editor - Professional Dental Imaging</title>
        <meta
          name="description"
          content="Professional 3D dental model viewer and editor for clinical precision."
        />
      </Helmet>

      {/* Navigation */}
      <nav className={styles.nav}>
        <div className={styles.navContent}>
          <div className={styles.logo}>
            <Box className={styles.logoIcon} />
            <span>DentalEdit 3D</span>
          </div>
          <div className={styles.navLinks}>
            <Button variant="ghost" asChild>
              <Link to="/editor">Editor</Link>
            </Button>
            <Button asChild>
              <Link to="/editor">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Precision 3D Dental <br />
            <span className={styles.highlight}>Model Editor</span>
          </h1>
          <p className={styles.heroSubtitle}>
            A professional-grade tool for viewing, analyzing, and annotating
            dental 3D models with clinical precision. Upload your scans and
            start editing in seconds.
          </p>
          <div className={styles.heroActions}>
            <Button size="lg" asChild>
              <Link to="/editor">
                Open Editor <ArrowRight size={18} />
              </Link>
            </Button>
            <Button variant="outline" size="lg">
              View Demo
            </Button>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.heroCard}>
            <div className={styles.cardHeader}>
              <div className={styles.dot} />
              <div className={styles.dot} />
              <div className={styles.dot} />
            </div>
            <div className={styles.cardBody}>
              <div className={styles.placeholderModel}>
                <div className={styles.scanLine} />
                <Box size={64} className={styles.placeholderIcon} />
                <span>Interactive 3D Viewport</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className={styles.features}>
        <div className={styles.featuresHeader}>
          <h2>Clinical Capabilities</h2>
          <p>Designed for dental professionals and lab technicians.</p>
        </div>

        <div className={styles.featureGrid}>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <Box size={24} />
            </div>
            <h3>Universal Format Support</h3>
            <p>
              Seamlessly load .STL, .OBJ, and .PLY files directly from your
              intraoral scanner or lab software.
            </p>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <ScanLine size={24} />
            </div>
            <h3>Tooth Identification</h3>
            <p>
              Intelligent selection system using standard dental notation (1-32)
              for precise treatment planning.
            </p>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <Palette size={24} />
            </div>
            <h3>Visual Annotation</h3>
            <p>
              Apply custom color coding to specific teeth to mark treatments,
              decay, or materials.
            </p>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <Settings size={24} />
            </div>
            <h3>Professional Tools</h3>
            <p>
              Advanced viewport controls with orbit, pan, and zoom capabilities
              for detailed inspection.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <p>
            &copy; {new Date().getFullYear()} DentalEdit 3D. All rights
            reserved.
          </p>
          <div className={styles.footerLinks}>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}