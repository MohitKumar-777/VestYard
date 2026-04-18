import { ArrowRight, Users, TrendingUp, Shield, Handshake, BarChart3, Wallet, ChevronRight, CheckCircle2, Star } from "lucide-react";
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import './landing.css';

export default function VestYardLanding() {
  const navigate = useNavigate(); // Initialize navigate hook

  // Define goToSignup function to redirect to /signup
  const goToSignup = () => {
    navigate('/signup');
  };

  return (
    <div className="container">
      {/* Navigation */}
      <nav className="nav">
        <div className="navContainer">
          <div className="navContent">
            <div className="logo">
              <div className="logoIcon">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <span className="logoText">VestYard</span>
            </div>
            <div className="navLinks">
              <a href="#how-it-works" className="navLink">How It Works</a>
              <a href="#benefits" className="navLink">Benefits</a>
              <a href="#testimonials" className="navLink">Testimonials</a>
            </div>
            <div className="navButtons">
              <button className="btn btnGhost btnSm" style={{ display: 'none' }}>Sign In</button>
              <button className="btn btnPrimary btnSm" onClick={goToSignup}>
                Get Started
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="heroBackground" />
        <div className="heroContainer">
          <div className="heroGrid">
            <div className="heroContent">
              <span className="heroBadge">
                🚀 Connecting Capital with Opportunity
              </span>
              <h1 className="heroTitle">
                Invest in Local Businesses.{" "}
                <span className="heroTitleAccent">Earn Passive Income.</span>
              </h1>
              <p className="heroDescription">
                VestYard bridges investors seeking steady returns with ambitious operators running small local businesses. Start earning or growing today.
              </p>
              <div className="heroButtons">
                <button className="btn btnPrimary btnLg" onClick={goToSignup}>
                  I'm an Investor
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
                <button className="btn btnOutline btnLg" onClick={goToSignup}>
                  I'm an Operator
                  <ChevronRight className="w-4 h-4 ml-2" />
                </button>
              </div>
              <div className="heroMetrics">
                <div className="metric">
                  <div className="metricValue">$2.5M+</div>
                  <div className="metricLabel">Capital Deployed</div>
                </div>
                <div className="metricDivider" />
                <div className="metric">
                  <div className="metricValue">450+</div>
                  <div className="metricLabel">Active Partnerships</div>
                </div>
                <div className="metricDivider" />
                <div className="metric">
                  <div className="metricValue metricValueAccent">18%</div>
                  <div className="metricLabel">Avg. Returns</div>
                </div>
              </div>
            </div>
            
            <div className="illustration">
              <div className="illustrationInner">
                <div className="illustrationGlow" />
                <div className="illustrationCard card">
                  <div className="illustrationContent">
                    <div className="investorBox">
                      <div className="investorIcon">
                        <TrendingUp className="w-6 h-6 text-white" />
                      </div>
                      <div className="investorInfo">
                        <div className="investorLabel">Investor</div>
                        <div className="investorName">Sarah M.</div>
                      </div>
                    </div>
                    
                    <div className="handshakeContainer">
                      <div className="handshakeContent">
                        <div className="pulse pulseOrange" />
                        <div className="gradientLine gradientLineOrange" />
                        <Handshake className="w-8 h-8" style={{ color: 'var(--brand)' }} />
                        <div className="gradientLine gradientLineBlue" />
                        <div className="pulse pulseBlue" />
                      </div>
                    </div>
                    
                    <div className="operatorBox">
                      <div className="operatorIcon">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div className="investorInfo">
                        <div className="investorLabel">Operator</div>
                        <div className="investorName">John's Food Stall</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="howItWorks">
        <div className="sectionContainer">
          <div className="sectionHeader">
            <span className="sectionBadge badgeBlue">Simple Process</span>
            <h2 className="sectionTitle">How VestYard Works</h2>
            <p className="sectionDescription">Three simple steps to start investing or receive funding for your business</p>
          </div>
          
          <div className="stepsGrid">
            <div className="connectionLine" />
            
            <div className="stepCard">
              <div className="stepNumber">1</div>
              <div className="stepIcon iconOrange">
                <Users className="w-8 h-8" style={{ color: 'var(--brand)' }} />
              </div>
              <h3 className="stepTitle">Create Your Profile</h3>
              <p className="stepDescription">
                Sign up as an investor or operator. Complete your profile with goals, preferences, and requirements.
              </p>
            </div>
            
            <div className="stepCard">
              <div className="stepNumber">2</div>
              <div className="stepIcon iconBlue">
                <Handshake className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="stepTitle">Get Matched</h3>
              <p className="stepDescription">
                Our algorithm connects investors with vetted operators. Review profiles, terms, and business plans.
              </p>
            </div>
            
            <div className="stepCard">
              <div className="stepNumber">3</div>
              <div className="stepIcon iconGreen">
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="stepTitle">Start Growing</h3>
              <p className="stepDescription">
                Finalize agreements and begin your partnership. Track performance and earnings in real-time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="benefits">
        <div className="sectionContainer">
          <div className="benefitsGrid">
            <div className="benefitColumn">
              <span className="sectionBadge badgeOrange">For Investors</span>
              <h2 className="benefitTitle">Grow Your Wealth with Local Businesses</h2>
              <p className="benefitDescription">
                Diversify your portfolio with high-yield investments in vetted local businesses. Earn passive income while supporting entrepreneurs.
              </p>
              
              <div className="benefitsList">
                {[
                  { icon: TrendingUp, title: "Higher Returns", desc: "Earn 15-25% annual returns, outperforming traditional investments" },
                  { icon: Shield, title: "Vetted Opportunities", desc: "All operators are thoroughly screened and verified by our team" },
                  { icon: BarChart3, title: "Full Transparency", desc: "Track business performance and earnings in real-time on your dashboard" },
                  { icon: Wallet, title: "Easy Diversification", desc: "Spread investments across multiple businesses to minimize risk" }
                ].map((benefit, idx) => (
                  <div key={idx} className="benefitCard benefitCardOrange">
                    <div className="benefitCardContent">
                      <div className="benefitIcon benefitIconOrange">
                        <benefit.icon className="w-6 h-6" style={{ color: 'var(--brand)' }} />
                      </div>
                      <div className="benefitText">
                        <h3 className="benefitCardTitle">{benefit.title}</h3>
                        <p className="benefitCardDescription">{benefit.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="benefitColumn">
              <span className="sectionBadge badgeBlue">For Operators</span>
              <h2 className="benefitTitle">Scale Your Business with Smart Capital</h2>
              <p className="benefitDescription">
                Access funding without traditional loans. Partner with investors who believe in your vision and share in your success.
              </p>
              
              <div className="benefitsList">
                {[
                  { icon: Wallet, title: "Quick Funding", desc: "Get matched with investors in days, not months. No lengthy bank approvals" },
                  { icon: Users, title: "No Debt, No Stress", desc: "Equity partnerships mean no monthly loan payments or interest charges" },
                  { icon: BarChart3, title: "Growth Support", desc: "Access mentorship, resources, and a network of successful entrepreneurs" },
                  { icon: CheckCircle2, title: "Flexible Terms", desc: "Negotiate terms that work for your business model and growth plans" }
                ].map((benefit, idx) => (
                  <div key={idx} className="benefitCard benefitCardBlue">
                    <div className="benefitCardContent">
                      <div className="benefitIcon benefitIconBlue">
                        <benefit.icon className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="benefitText">
                        <h3 className="benefitCardTitle">{benefit.title}</h3>
                        <p className="benefitCardDescription">{benefit.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="testimonials">
        <div className="sectionContainer">
          <div className="sectionHeader">
            <span className="sectionBadge badgePurple">Success Stories</span>
            <h2 className="sectionTitle">Trusted by Investors & Operators</h2>
            <p className="sectionDescription">Real stories from our growing community</p>
          </div>
          
          <div className="testimonialsGrid">
            {[
              {
                name: "Michael Chen",
                role: "Investor",
                text: "I've invested in 5 businesses through VestYard and consistently see 20%+ returns. The platform makes passive income actually passive.",
                rating: 5
              },
              {
                name: "Maria Rodriguez",
                role: "Food Cart Operator",
                text: "VestYard helped me expand from one cart to three. My investor believed in my vision when banks wouldn't even talk to me.",
                rating: 5
              },
              {
                name: "David Park",
                role: "Investor",
                text: "Finally, an investment platform that connects me with real businesses in my community. Love seeing them grow!",
                rating: 5
              }
            ].map((testimonial, idx) => (
              <div key={idx} className="testimonialCard">
                <div className="rating">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="testimonialText">"{testimonial.text}"</p>
                <div className="testimonialAuthor">
                  <div className="authorAvatar">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="authorName">{testimonial.name}</div>
                    <div className="authorRole">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="trustMetrics">
            {[
              { value: "99.2%", label: "Success Rate" },
              { value: "4.9/5", label: "User Rating" },
              { value: "$500K", label: "Avg. Investment" },
              { value: "24/7", label: "Support" }
            ].map((metric, idx) => (
              <div key={idx} className="trustMetric">
                <div className="trustMetricValue">{metric.value}</div>
                <div className="trustMetricLabel">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="finalCta">
        <div className="ctaPattern" />
        <div className="ctaContent">
          <h2 className="ctaTitle">Ready to Start Your Journey?</h2>
          <p className="ctaDescription">
            Join thousands of investors and operators building wealth together on VestYard
          </p>
          <div className="ctaButtons">
            <button className="btn btnWhite btnXl" onClick={goToSignup}>
              Join VestYard Today
              <ArrowRight className="w-5 h-5 ml-2" />
            </button>
            <button className="btn btnOutlineWhite btnXl">
              Schedule a Demo
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footerContainer">
          <div className="footerGrid">
            <div className="footerBrand">
              <div className="footerLogo">
                <div className="logoIcon">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <span className="footerLogoText">VestYard</span>
              </div>
              <p className="footerDescription">
                Connecting investors with local business operators to create mutual prosperity and community growth.
              </p>
              <div className="socialLinks">
                <a href="#" className="socialLink">
                  <span className="sr-only">Twitter</span>
                  𝕏
                </a>
                <a href="#" className="socialLink">
                  <span className="sr-only">LinkedIn</span>
                  in
                </a>
              </div>
            </div>
            
            <div className="footerSection">
              <h3>Platform</h3>
              <ul className="footerLinks">
                <li><a href="#" className="footerLink">For Investors</a></li>
                <li><a href="#" className="footerLink">For Operators</a></li>
                <li><a href="#" className="footerLink">How It Works</a></li>
                <li><a href="#" className="footerLink">Success Stories</a></li>
              </ul>
            </div>
            
            <div className="footerSection">
              <h3>Company</h3>
              <ul className="footerLinks">
                <li><a href="#" className="footerLink">About Us</a></li>
                <li><a href="#" className="footerLink">Contact</a></li>
                <li><a href="#" className="footerLink">Privacy Policy</a></li>
                <li><a href="#" className="footerLink">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="footerBottom">
            <p>&copy; 2024 VestYard. All rights reserved. Built for connecting capital with opportunity.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}