import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../hooks/useTranslation';
import PageMeta from '../../components/Seo/PageMeta';
import lookFemaleSekarImg from '../../assets/images/look-female-sekar-kebaya.jpg';
import lookCoupleImg from '../../assets/images/look-atelier-couple.jpg';
import lookBerkainOuterImg from '../../assets/images/look-berkain-outer.jpg';
import parangImg from '../../assets/images/studio-parang-tulis.jpg';
import kawungImg from '../../assets/images/studio-kawung-sogan.jpg';
import kontemporerImg from '../../assets/images/studio-blazer-lereng-noir.jpg';
import './About.css';

const About = () => {
  const { t } = useTranslation();

  const techniques = [
    {
      index: '01',
      title: t('home.batikTulis'),
      subtitle: t('about.tulisSubtitle'),
      body: t('about.tulisBody'),
      image: parangImg,
      alt: t('home.categoryTulisAlt'),
      to: '/shop?category=Batik Tulis',
    },
    {
      index: '02',
      title: t('home.batikCap'),
      subtitle: t('about.capSubtitle'),
      body: t('about.capBody'),
      image: kawungImg,
      alt: t('home.categoryCapAlt'),
      to: '/shop?category=Batik Cap',
    },
    {
      index: '03',
      title: t('home.batikPrinting'),
      subtitle: t('about.printingSubtitle'),
      body: t('about.printingBody'),
      image: kontemporerImg,
      alt: t('home.categoryPrintingAlt'),
      to: '/shop?category=Batik Printing',
    },
  ];

  const principles = [
    {
      index: '01',
      title: t('about.principle1Title'),
      body: t('about.principle1Body'),
    },
    {
      index: '02',
      title: t('about.principle2Title'),
      body: t('about.principle2Body'),
    },
    {
      index: '03',
      title: t('about.principle3Title'),
      body: t('about.principle3Body'),
    },
  ];

  return (
    <div className="about-page">
      <PageMeta
        title={t('about.title')}
        description={t('about.metaDescription')}
      />

      {/* Full-Bleed Obsidian Atelier Hero */}
      <section className="about-hero" aria-labelledby="about-hero-title">
        <div className="about-hero__bg" aria-hidden="true">
          <img src={lookCoupleImg} alt="" width={1400} height={788} {...{ fetchpriority: 'high' }} />
          <div className="about-hero__scrim" />
        </div>

        <div className="container about-hero__inner">
          <div className="about-hero__copy">
            <p className="about-hero__kicker">{t('about.heroKicker')}</p>
            <h1 id="about-hero-title" className="about-hero__title">
              {t('about.ourStory')}
            </h1>
            <p className="about-hero__subtitle">{t('about.heroSubtitle')}</p>
          </div>

          <div className="about-hero__plaque liquid-glass-dark">
            <span className="about-hero__plaque-kicker">{t('about.storyKicker')}</span>
            <p>{t('about.storyTagline')}</p>
          </div>
        </div>
      </section>

      {/* Brand Narrative & Editorial Diptych */}
      <section className="about-story" aria-labelledby="about-story-title">
        <div className="container about-story__grid">
          <div className="about-story__text">
            <p className="about-kicker">{t('about.storyKicker')}</p>
            <h2 id="about-story-title">{t('about.storyHeading')}</h2>
            <p className="about-story__tagline">{t('about.storyTagline')}</p>
            <p>{t('about.storyP1')}</p>
            <p>{t('about.storyP2')}</p>
          </div>

          <div className="about-story__gallery">
            <figure className="about-story__media about-story__media--main">
              <img
                src={lookFemaleSekarImg}
                alt={t('about.storyImageAlt')}
                width={1050}
                height={1400}
                loading="lazy"
              />
            </figure>
            <figure className="about-story__media about-story__media--inset">
              <img
                src={lookBerkainOuterImg}
                alt={t('home.lookbookLook2Title')}
                width={1050}
                height={1400}
                loading="lazy"
              />
            </figure>
          </div>
        </div>
      </section>

      {/* Three Batik Disciplines (Warm Linen) */}
      <section className="about-techniques" aria-labelledby="about-techniques-title">
        <div className="container">
          <header className="about-section-head">
            <div>
              <p className="about-kicker">{t('about.techniquesKicker')}</p>
              <h2 id="about-techniques-title">{t('about.techniquesHeading')}</h2>
            </div>
            <p className="about-section-head__lead">{t('about.techniquesLead')}</p>
          </header>

          <div className="about-techniques__grid">
            {techniques.map((item) => (
              <article key={item.index} className="about-technique">
                <div className="about-technique__media">
                  <img
                    src={item.image}
                    alt={item.alt}
                    width={600}
                    height={750}
                    loading="lazy"
                  />
                </div>
                <div className="about-technique__body">
                  <span className="about-index" aria-hidden="true">
                    {item.index}
                  </span>
                  <h3>{item.title}</h3>
                  <p className="about-technique__subtitle">{item.subtitle}</p>
                  <p className="about-technique__desc">{item.body}</p>
                  <Link to={item.to} className="about-text-link">
                    {t('home.viewCollection')}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Atelier Principles */}
      <section className="about-principles" aria-labelledby="about-principles-title">
        <div className="container">
          <header className="about-section-head">
            <div>
              <p className="about-kicker">{t('about.principlesKicker')}</p>
              <h2 id="about-principles-title">{t('about.principlesHeading')}</h2>
            </div>
          </header>

          <div className="about-principles__grid">
            {principles.map((principle) => (
              <article key={principle.index} className="about-principle">
                <span className="about-index" aria-hidden="true">
                  {principle.index}
                </span>
                <h3>{principle.title}</h3>
                <p>{principle.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Obsidian Closing CTA Card */}
      <section className="about-cta" aria-labelledby="about-cta-title">
        <div className="container">
          <div className="about-cta__card">
            <div>
              <h2 id="about-cta-title">{t('about.ctaHeading')}</h2>
              <p>{t('about.ctaBody')}</p>
            </div>
            <Link to="/shop" className="atelier-btn-gold">
              {t('about.ctaButton')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
