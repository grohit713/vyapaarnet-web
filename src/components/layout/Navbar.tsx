import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, X } from 'lucide-react';
import { Button } from '../common/Button';

export const Navbar: React.FC = () => {
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
    const closeMenu = () => setIsMenuOpen(false);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Marketplace', path: '/marketplace' },
        { name: 'About', path: '/about' },
        { name: 'Contact', path: '/contact' },
    ];

    return (
        <nav style={{
            backgroundColor: 'white',
            borderBottom: '1px solid var(--neutral-gray-200)',
            position: 'sticky',
            top: 0,
            zIndex: 50
        }}>
            <div className="container" style={{
                height: '4rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                {/* Logo */}
                <Link to="/" onClick={closeMenu} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
                    <span style={{
                        fontSize: '1.5rem',
                        fontWeight: 800,
                        color: 'var(--primary-teal)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        fontFamily: "'Inter', sans-serif"
                    }}>
                        vyapaarnet
                    </span>
                </Link>

                {/* Desktop Search Bar */}
                <div style={{ flex: 1, maxWidth: '24rem', margin: '0 1.5rem' }} className="hidden-mobile">
                    <div style={{ position: 'relative' }}>
                        <Search style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--neutral-gray-400)', width: '1.1rem' }} />
                        <input
                            type="text"
                            placeholder="Search..."
                            style={{
                                width: '100%',
                                padding: '0.5rem 1rem 0.5rem 2.25rem',
                                borderRadius: '9999px',
                                border: '1px solid var(--neutral-gray-300)',
                                outline: 'none',
                                fontSize: '0.875rem'
                            }}
                        />
                    </div>
                </div>

                {/* Desktop Actions */}
                <div className="hidden-mobile" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Button variant="ghost" size="sm" className="btn-animated btn-shine" onClick={() => navigate('/login')}>Login</Button>
                    <Button size="sm" className="pulse-glow" onClick={() => navigate('/register')}>Get Started</Button>
                </div>

                {/* Mobile Menu Toggle */}
                <div className="show-mobile" style={{ display: 'none' }}>
                    <button
                        onClick={toggleMenu}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--neutral-gray-800)' }}
                    >
                        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
            </div>

            {/* Mobile Navigation Overlay */}
            <div className={`mobile-nav-overlay ${isMenuOpen ? 'open' : ''}`}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '2rem' }}>
                    <div style={{ position: 'relative', marginBottom: '1rem' }}>
                        <Search style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--neutral-gray-400)', width: '1.25rem' }} />
                        <input
                            type="text"
                            placeholder="Search products..."
                            style={{
                                width: '100%',
                                padding: '0.75rem 1rem 0.75rem 2.5rem',
                                borderRadius: '0.5rem',
                                border: '1px solid var(--neutral-gray-300)',
                                outline: 'none'
                            }}
                        />
                    </div>

                    <Link to="/login" onClick={closeMenu} style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--neutral-gray-800)', textDecoration: 'none' }}>Login</Link>
                    <Link to="/register" onClick={closeMenu} style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary-teal)', textDecoration: 'none' }}>Get Started</Link>

                    <hr style={{ border: 'none', borderTop: '1px solid var(--neutral-gray-200)', margin: '0.5rem 0' }} />

                    {navLinks.map(link => (
                        <Link
                            key={link.path}
                            to={link.path}
                            onClick={closeMenu}
                            style={{ fontSize: '1.1rem', color: 'var(--neutral-gray-600)', textDecoration: 'none' }}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>
            </div>
        </nav>
    );
};

