import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowDownRight, ArrowRight, Check, Clock3, MapPin, PackageCheck, ShieldCheck, Truck } from 'lucide-react';

import AppLogoIcon from '@/components/app-logo-icon';
import { type SharedData } from '@/types';

const services = [
    {
        icon: PackageCheck,
        image: '/images/features/parcel.webp',
        title: 'Every parcel, accounted for',
        description: 'Keep shipment details, recipient information, and delivery status together in one clear view.',
    },
    {
        icon: MapPin,
        image: '/images/features/network.webp',
        title: 'A network that stays connected',
        description: 'Coordinate transit hubs and keep each handoff moving along the right route.',
    },
    {
        icon: Clock3,
        image: '/images/features/updates.webp',
        title: 'Updates as they happen',
        description: 'Record parcel milestones and give your team a reliable picture of what is in motion.',
    },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Express-Courier PDS | Package delivery, organized">
                <meta
                    name="description"
                    content="Manage parcels, transit hubs, dispatches, and shipment updates in one organized courier workspace."
                />
            </Head>

            <main className="landing-page">
                <header className="landing-header">
                    <Link href={route('home')} className="landing-brand" aria-label="Express-Courier home">
                        <span className="landing-brand-mark">
                            <AppLogoIcon className="h-7 w-7 text-[#dce8f7]" />
                        </span>
                        <span>Express-Courier <span className="landing-brand-light">PDS</span></span>
                    </Link>

                    <nav className="landing-nav" aria-label="Main navigation">
                        <a href="#how-it-works">How it works</a>
                        <a href="#features">Features</a>
                        {auth.user ? (
                            <Link href={route('dashboard')} className="landing-nav-cta">
                                Open dashboard <ArrowRight className="h-4 w-4" />
                            </Link>
                        ) : (
                            <>
                                <Link href={route('login')} className="landing-login-link">Log in</Link>
                                <Link href={route('register')} className="landing-nav-cta">
                                    Get started <ArrowRight className="h-4 w-4" />
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <section className="landing-hero">
                    <div className="landing-hero-copy">
                        <div className="landing-eyebrow">
                            <span className="landing-eyebrow-dot" />
                            YOUR DELIVERY WORKSPACE
                        </div>
                        <h1>Good deliveries start with <span>everything in its place.</span></h1>
                        <p className="landing-hero-description">
                            Bring parcels, hubs, and shipment updates together. A calmer, clearer way to keep every delivery moving.
                        </p>
                        <div className="landing-actions">
                            {auth.user ? (
                                <Link href={route('dashboard')} className="landing-primary-button">
                                    Go to dashboard <ArrowRight className="h-4 w-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link href={route('register')} className="landing-primary-button">
                                        Get started <ArrowRight className="h-4 w-4" />
                                    </Link>
                                    <Link href={route('login')} className="landing-secondary-button">
                                        Sign in to your account
                                    </Link>
                                </>
                            )}
                        </div>
                        <div className="landing-trust-note">
                            <ShieldCheck className="h-4 w-4" />
                            One secure workspace for your delivery operations
                        </div>
                    </div>

                    <div className="landing-hero-art" aria-label="Illustration of a parcel moving through a delivery network">
                        <div className="landing-art-grid" />
                        <div className="landing-orbit landing-orbit-one" />
                        <div className="landing-orbit landing-orbit-two" />
                        <div className="landing-route landing-route-top">
                            <span /><span /><span />
                        </div>
                        <div className="landing-route landing-route-bottom">
                            <span /><span /><span />
                        </div>
                        <div className="landing-route-label landing-route-label-top">
                            <MapPin className="h-3.5 w-3.5" /> TRANSIT HUB
                        </div>
                        <div className="landing-route-label landing-route-label-bottom">
                            <MapPin className="h-3.5 w-3.5" /> DELIVERY POINT
                        </div>

                        <div className="landing-parcel">
                            <div className="landing-parcel-top" />
                            <div className="landing-parcel-face">
                                <div className="landing-parcel-tape" />
                                <div className="landing-parcel-label">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                            </div>
                        </div>

                        <div className="landing-status-card">
                            <span className="landing-status-icon"><Truck className="h-4 w-4" /></span>
                            <span><strong>On the move</strong><small>Shipment updates, in one place</small></span>
                            <span className="landing-status-check"><Check className="h-3.5 w-3.5" /></span>
                        </div>
                        <div className="landing-art-caption">
                            <span className="landing-caption-line" />
                            <span>FROM PICKUP TO ARRIVAL</span>
                        </div>
                    </div>

                    <a className="landing-scroll-cue" href="#features" aria-label="Scroll to features">
                        <ArrowDownRight className="h-4 w-4" />
                    </a>
                </section>

                <section id="features" className="landing-features">
                    <div className="landing-section-heading">
                        <span className="landing-section-kicker">BUILT FOR THE WHOLE JOURNEY</span>
                        <h2>Less chasing. More delivering.</h2>
                        <p>The essential tools to keep your courier operation clear and connected.</p>
                    </div>
                    <div className="landing-feature-grid">
                        {services.map(({ icon: Icon, image, title, description }, index) => (
                            <article className="landing-feature-card" key={title}>
                                <div className="landing-feature-topline">
                                    <span className="landing-feature-icon"><Icon className="h-5 w-5" /></span>
                                    <span className="landing-feature-index">0{index + 1}</span>
                                </div>
                                <img className="landing-feature-artwork" src={image} alt="" />
                                <h3>{title}</h3>
                                <p>{description}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="how-it-works" className="landing-bottom-cta">
                    <div>
                        <span className="landing-section-kicker">READY WHEN YOU ARE</span>
                        <h2>Bring your delivery day into focus.</h2>
                    </div>
                    <Link href={auth.user ? route('dashboard') : route('register')} className="landing-primary-button">
                        {auth.user ? 'Open your dashboard' : 'Create your workspace'}
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </section>

                <footer className="landing-footer">
                    <Link href={route('home')} className="landing-footer-brand">
                        <AppLogoIcon className="h-5 w-5 text-[#93b9db]" />
                        Express-Courier PDS
                    </Link>
                    <span>Package delivery, organized.</span>
                    <span>© {new Date().getFullYear()} Express-Courier PDS</span>
                </footer>
            </main>
        </>
    );
}
