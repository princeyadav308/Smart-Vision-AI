import React, { useState } from 'react';
import { Shield, Lock, User, Eye, EyeOff, AlertCircle } from 'lucide-react';

interface LoginPageProps {
    onLoginSuccess: () => void;
}

// Hardcoded credentials for 2 users
const VALID_USERS = [
    { userId: 'admin', password: 'admin123' },
    { userId: 'operator', password: 'operator123' }
];

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate a brief loading state for UX
        setTimeout(() => {
            const isValidUser = VALID_USERS.some(
                (user) => user.userId === userId && user.password === password
            );

            if (isValidUser) {
                // Store authentication state in sessionStorage
                sessionStorage.setItem('isAuthenticated', 'true');
                sessionStorage.setItem('currentUser', userId);
                onLoginSuccess();
            } else {
                setError('Invalid credentials. Please try again.');
                setIsLoading(false);
            }
        }, 800);
    };

    return (
        <div style={styles.container}>
            {/* Background gradient overlay */}
            <div style={styles.backgroundOverlay}></div>

            {/* Animated particles effect */}
            <div style={styles.particlesContainer}>
                {[...Array(20)].map((_, i) => (
                    <div
                        key={i}
                        style={{
                            ...styles.particle,
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 5}s`,
                            animationDuration: `${15 + Math.random() * 10}s`,
                        }}
                    />
                ))}
            </div>

            <div style={styles.loginCard}>
                {/* Logo and Title */}
                <div style={styles.header}>
                    <div style={styles.logoContainer}>
                        <Shield size={48} color="#3b82f6" />
                        <div style={styles.logoGlow}></div>
                    </div>
                    <h1 style={styles.title}>Smart Vision AI</h1>
                    <p style={styles.subtitle}>Maritime Safety System</p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} style={styles.form}>
                    {/* User ID Field */}
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>User ID</label>
                        <div style={styles.inputWrapper}>
                            <User size={20} color="#6b7280" style={styles.inputIcon} />
                            <input
                                type="text"
                                value={userId}
                                onChange={(e) => setUserId(e.target.value)}
                                placeholder="Enter your user ID"
                                style={styles.input}
                                required
                            />
                        </div>
                    </div>

                    {/* Password Field */}
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Password</label>
                        <div style={styles.inputWrapper}>
                            <Lock size={20} color="#6b7280" style={styles.inputIcon} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                style={styles.input}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={styles.eyeButton}
                            >
                                {showPassword ? (
                                    <EyeOff size={20} color="#6b7280" />
                                ) : (
                                    <Eye size={20} color="#6b7280" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div style={styles.errorContainer}>
                            <AlertCircle size={18} color="#ef4444" />
                            <span style={styles.errorText}>{error}</span>
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        style={{
                            ...styles.submitButton,
                            opacity: isLoading ? 0.7 : 1,
                            cursor: isLoading ? 'not-allowed' : 'pointer',
                        }}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <div style={styles.spinner}></div>
                        ) : (
                            <>
                                <Lock size={20} />
                                <span>Sign In</span>
                            </>
                        )}
                    </button>
                </form>

                {/* Footer */}
                <div style={styles.footer}>
                    <p style={styles.footerText}>Authorized Personnel Only</p>
                </div>
            </div>

            {/* Inline Keyframes */}
            <style>
                {`
          @keyframes float {
            0%, 100% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
            10% { opacity: 0.5; }
            90% { opacity: 0.5; }
            100% { transform: translateY(-100vh) rotate(720deg); opacity: 0; }
          }
          @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 0.5; }
            50% { transform: scale(1.2); opacity: 0.8; }
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          input::placeholder {
            color: #6b7280;
          }
          input:focus {
            outline: none;
            border-color: #3b82f6 !important;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
          }
        `}
            </style>
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    container: {
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        position: 'relative',
        overflow: 'hidden',
    },
    backgroundOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(ellipse at center, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
    },
    particlesContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
    },
    particle: {
        position: 'absolute',
        width: '6px',
        height: '6px',
        background: 'rgba(59, 130, 246, 0.6)',
        borderRadius: '50%',
        animation: 'float 20s linear infinite',
    },
    loginCard: {
        width: '100%',
        maxWidth: '420px',
        padding: '40px',
        background: 'rgba(30, 41, 59, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        border: '1px solid rgba(59, 130, 246, 0.2)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 50px rgba(59, 130, 246, 0.1)',
        zIndex: 10,
    },
    header: {
        textAlign: 'center',
        marginBottom: '32px',
    },
    logoContainer: {
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '16px',
    },
    logoGlow: {
        position: 'absolute',
        width: '80px',
        height: '80px',
        background: 'rgba(59, 130, 246, 0.3)',
        borderRadius: '50%',
        filter: 'blur(20px)',
        animation: 'pulse 3s ease-in-out infinite',
    },
    title: {
        fontSize: '28px',
        fontWeight: 700,
        color: '#f8fafc',
        margin: '0 0 8px 0',
        letterSpacing: '-0.5px',
    },
    subtitle: {
        fontSize: '16px',
        color: '#94a3b8',
        margin: 0,
        fontWeight: 500,
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    label: {
        fontSize: '14px',
        fontWeight: 600,
        color: '#e2e8f0',
    },
    inputWrapper: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
    },
    inputIcon: {
        position: 'absolute',
        left: '16px',
        pointerEvents: 'none',
    },
    input: {
        width: '100%',
        padding: '14px 16px 14px 48px',
        fontSize: '15px',
        color: '#f8fafc',
        background: 'rgba(15, 23, 42, 0.8)',
        border: '1px solid rgba(100, 116, 139, 0.3)',
        borderRadius: '12px',
        transition: 'all 0.2s ease',
        boxSizing: 'border-box',
    },
    eyeButton: {
        position: 'absolute',
        right: '16px',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    errorContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 16px',
        background: 'rgba(239, 68, 68, 0.1)',
        border: '1px solid rgba(239, 68, 68, 0.3)',
        borderRadius: '10px',
    },
    errorText: {
        fontSize: '14px',
        color: '#fca5a5',
        fontWeight: 500,
    },
    submitButton: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        padding: '16px',
        fontSize: '16px',
        fontWeight: 600,
        color: '#ffffff',
        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
        border: 'none',
        borderRadius: '12px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        marginTop: '8px',
        boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)',
    },
    spinner: {
        width: '24px',
        height: '24px',
        border: '3px solid rgba(255, 255, 255, 0.3)',
        borderTopColor: '#ffffff',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
    },
    footer: {
        marginTop: '24px',
        textAlign: 'center',
    },
    footerText: {
        fontSize: '13px',
        color: '#64748b',
        margin: 0,
    },
};

export default LoginPage;
