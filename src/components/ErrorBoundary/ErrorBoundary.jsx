import React from 'react';
import PropTypes from 'prop-types';
import './ErrorBoundary.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught runtime error:', error, info?.componentStack);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-boundary" role="alert">
          <div className="error-boundary__card">
            <p className="error-boundary__kicker">Janoer Koening Atelier</p>
            <h1 className="error-boundary__title">Halaman mengalami kendala</h1>
            <p className="error-boundary__body">
              Terjadi kesalahan tak terduga saat memuat tampilan ini. Silakan muat ulang
              halaman atau kembali ke beranda.
            </p>
            <div className="error-boundary__actions">
              <button
                type="button"
                className="error-boundary__btn error-boundary__btn--primary"
                onClick={this.handleReload}
              >
                Muat Ulang Halaman
              </button>
              <a href="/" className="error-boundary__btn error-boundary__btn--outline">
                Kembali ke Beranda
              </a>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ErrorBoundary;
