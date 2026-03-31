import React from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Button } from '../../components/common/Button';
import { ShieldCheck, TrendingUp, Truck, Factory, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AboutPage: React.FC = () => {
    const navigate = useNavigate();

    React.useEffect(() => {
        document.title = "About VyapaarNet | How it Works | B2B Marketplace";
    }, []);

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />

            <main style={{ flex: 1, backgroundColor: 'white' }}>
                {/* Hero Section */}
                <section style={{ 
                    padding: '5rem 0', 
                    background: 'linear-gradient(135deg, var(--primary-teal) 0%, #0d9488 100%)',
                    color: 'white',
                    textAlign: 'center'
                }}>
                    <div className="container">
                        <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1.5rem' }}>About VyapaarNet</h1>
                        <p style={{ fontSize: '1.25rem', maxWidth: '800px', margin: '0 auto', opacity: 0.9 }}>
                            Connecting India's Manufacturers directly with Shopkeepers to eliminate middlemen and drive sustainable growth.
                        </p>
                    </div>
                </section>

                {/* Company Story */}
                <section className="py-responsive">
                    <div className="container">
                        <div className="flex-col-mobile flex-row-tablet" style={{ alignItems: 'center', gap: '4rem' }}>
                            <div style={{ flex: 1 }}>
                                <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--neutral-gray-900)' }}>Our Mission</h2>
                                <p style={{ color: 'var(--neutral-gray-600)', lineHeight: 1.8, marginBottom: '1.5rem', fontSize: '1.1rem' }}>
                                    VyapaarNet was founded with a simple goal: to make B2B trade in India transparent, secure, and highly efficient. 
                                    Traditional supply chains are often clogged with multiple layers of middlemen, which increases costs for shopkeepers 
                                    and reduces margins for manufacturers.
                                </p>
                                <p style={{ color: 'var(--neutral-gray-600)', lineHeight: 1.8, fontSize: '1.1rem' }}>
                                    We provide a direct bridge between these two critical pillars of the Indian economy, 
                                    empowering local manufacturers to reach a nationwide audience while offering retail shops 
                                    access to bulk pricing without the middleman markups.
                                </p>
                            </div>
                            <div style={{ flex: 1, backgroundColor: 'var(--primary-teal-light)', padding: '3rem', borderRadius: '1.5rem', textAlign: 'center' }}>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <ShieldCheck size={64} color="var(--primary-teal)" style={{ margin: '0 auto' }} />
                                </div>
                                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f766e', marginBottom: '1rem' }}>Secure & Trusted</h3>
                                <p style={{ color: '#134e4a', opacity: 0.8 }}>
                                    By verifying every seller and implementing a secure payment gateway, we ensure that both parties 
                                    can trade with absolute peace of mind.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* How it Works Step-by-Step */}
                <section className="py-responsive" style={{ backgroundColor: 'var(--neutral-gray-50)' }}>
                    <div className="container text-center">
                        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '3rem' }}>How VyapaarNet Works</h2>
                        
                        <div className="grid-cols-1 grid-cols-2-md grid-cols-4-lg" style={{ gap: '2rem' }}>
                            <StepCard 
                                number="1" 
                                icon={<Factory size={32} />} 
                                title="Browse & Order" 
                                desc="Shopkeepers browse thousands of products and place orders directly with manufacturers." 
                            />
                            <StepCard 
                                number="2" 
                                icon={<CheckCircle2 size={32} />} 
                                title="Seller Confirms" 
                                desc="The manufacturer reviews the order details and confirms the availability and timeline." 
                            />
                            <StepCard 
                                number="3" 
                                icon={<TrendingUp size={32} />} 
                                title="10% Advance" 
                                desc="Buyer pays a 10% advance + 2% platform fee and commission (incl. GST) to lock the order." 
                            />
                            <StepCard 
                                number="4" 
                                icon={<Truck size={32} />} 
                                title="Shipped & Tracked" 
                                desc="Goods are shipped directly. Pay the balance on delivery according to agreed terms." 
                            />
                        </div>
                    </div>
                </section>

                {/* Policy Highlights */}
                <section className="py-responsive">
                    <div className="container">
                        <div style={{ 
                            backgroundColor: '#0f172a', 
                            borderRadius: '2rem', 
                            padding: '4rem', 
                            color: 'white',
                            textAlign: 'center'
                        }}>
                            <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1.5rem' }}>Our Payment Protection Policy</h2>
                            <p style={{ fontSize: '1.25rem', marginBottom: '2.5rem', maxWidth: '800px', marginInline: 'auto', opacity: 0.8 }}>
                                We understand the value of your hard-earned money. That's why every transaction on VyapaarNet 
                                is protected by our 5-day verification guarantee.
                            </p>
                            
                            <div style={{ 
                                display: 'inline-block', 
                                padding: '2rem', 
                                border: '1px solid rgba(255,255,255,0.2)', 
                                borderRadius: '1rem',
                                background: 'rgba(255,255,255,0.05)',
                                maxWidth: '600px',
                                textAlign: 'left'
                            }}>
                                <p style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', margin: 0 }}>
                                    <ShieldCheck size={24} style={{ flexShrink: 0, marginTop: '0.25rem' }} color="#2dd4bf" />
                                    <span>
                                        <strong>Our Guarantee:</strong> If any delay in payment or money is not getting back we will check and send it again in 5 working days.
                                    </span>
                                </p>
                            </div>
                            
                            <div style={{ marginTop: '3rem' }}>
                                <Button size="lg" onClick={() => navigate('/register')}>Sign Up Now</Button>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

const StepCard = ({ number, icon, title, desc }: { number: string, icon: React.ReactNode, title: string, desc: string }) => (
    <div style={{
        padding: '2rem',
        backgroundColor: 'white',
        borderRadius: '1.5rem',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
        position: 'relative'
    }}>
        <div style={{
            position: 'absolute',
            top: '-1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '2.5rem',
            height: '2.5rem',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-teal)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1.25rem',
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
        }}>
            {number}
        </div>
        <div style={{ color: 'var(--primary-teal)', marginBottom: '1rem', marginTop: '0.5rem' }}>
            {icon}
        </div>
        <h4 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--neutral-gray-900)' }}>{title}</h4>
        <p style={{ color: 'var(--neutral-gray-600)', fontSize: '0.925rem', lineHeight: 1.6 }}>{desc}</p>
    </div>
);
