"use client"

import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function TermsAndConditionsPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-white/80 bg-white/90 border-b border-gray-200">
        <div className="container mx-auto flex items-center justify-between py-4 px-4 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/Logo AREA.svg" alt="AREA Logo" width={40} height={40} className="h-10 w-10"/>
            <div className="text-2xl font-bold bg-gradient-to-r from-[#573280] to-[#23022E] bg-clip-text text-transparent">
              AREA
            </div>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" className="text-gray-600 hover:text-[#573280]">
                Back to Home
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Terms and Conditions
            </h1>
            <p className="text-lg text-gray-600">
              Last Updated: 29/10/2025
            </p>
          </div>

          {/* Terms Content */}
          <Card className="border-2 border-gray-200 shadow-lg">
            <CardContent className="p-8 md:p-12">
              <div className="prose prose-gray max-w-none">
                {/* Introduction */}
                <div className="mb-8">
                  <p className="text-gray-700 leading-relaxed">
                    Welcome to Area ("we," "our," "us"). These Terms and Conditions ("Terms") govern your access to and use of our website, services, and applications (collectively, the "Service"). By accessing or using Area, you agree to these Terms. If you do not agree, please do not use our Service.
                  </p>
                </div>

                {/* Section 1 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Description of the Service</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Area is a free workflow automation platform that allows users ("you," "your") to connect online services and automate tasks between them. The Service includes:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>Account authentication via email/password or third-party OAuth providers (e.g., Google, GitHub);</li>
                    <li>Integration with third-party APIs (e.g., Google Workspace, GitHub);</li>
                    <li>Creation and management of automated workflows ("Workflows").</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    Area is provided free of charge. We do not sell, rent, or trade your personal data, and we do not process payments or store payment information.
                  </p>
                </section>

                {/* Section 2 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Eligibility</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">To use Area, you must:</p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>Be at least 16 years old (or the digital consent age in your jurisdiction);</li>
                    <li>Have the legal capacity to enter into this agreement;</li>
                    <li>Provide accurate, up-to-date information when creating an account.</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    If you use Area on behalf of an organization, you confirm that you are authorized to bind that entity to these Terms.
                  </p>
                </section>

                {/* Section 3 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Account Registration and Security</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">You may register using:</p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>A username and password; or</li>
                    <li>An OAuth provider (e.g., Google Sign-In).</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    You are responsible for maintaining the confidentiality of your login information and all activity on your account. You agree to:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700 mt-4">
                    <li>Notify us immediately of any unauthorized use or breach;</li>
                    <li>Not share your account credentials with others.</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    We are not responsible for losses due to unauthorized account access resulting from your failure to safeguard credentials.
                  </p>
                </section>

                {/* Section 4 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Third-Party Integrations</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Area allows you to connect third-party services (e.g., Google, Slack, Trello) to your account. By connecting a third-party service:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>You authorize Area to access, use, and process data from those services as necessary to operate your Workflows;</li>
                    <li>You acknowledge that third-party services are governed by their own terms and privacy policies;</li>
                    <li>You are responsible for complying with those third-party terms.</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    We are not liable for any data handling, outages, or behavior of third-party services.
                  </p>
                </section>

                {/* Section 5 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">5. User Content and Data</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    You may provide, upload, or transmit data or configurations through the Service ("User Content"). You retain full ownership of your User Content, but you grant Area a limited, non-exclusive, worldwide, royalty-free licence to:
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    Use, store, and process your User Content solely to operate, maintain, and improve the Service.
                  </p>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    We do not claim ownership of your data and we do not use User Content for advertising or resale purposes.
                  </p>
                </section>

                {/* Section 6 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Privacy and GDPR Compliance</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Your privacy is important to us. Area processes personal data in compliance with the General Data Protection Regulation (EU) 2016/679 (GDPR) and applicable data protection laws.
                  </p>

                  <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">6.1 Data Collected</h3>
                  <p className="text-gray-700 leading-relaxed mb-4">We collect only data necessary to provide the Service, such as:</p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>Account information (email address, display name);</li>
                    <li>Authentication tokens (for OAuth integrations);</li>
                    <li>Workflow configurations.</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">We do not collect financial or payment data.</p>

                  <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">6.2 Legal Basis for Processing</h3>
                  <p className="text-gray-700 leading-relaxed mb-4">We process your personal data based on:</p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li><strong>Consent:</strong> when you connect third-party accounts or authorize access;</li>
                    <li><strong>Legitimate interest:</strong> to maintain and improve the Service;</li>
                    <li><strong>Legal obligation:</strong> to comply with applicable laws.</li>
                  </ul>

                  <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">6.3 Data Usage</h3>
                  <p className="text-gray-700 leading-relaxed mb-4">We use your data only to:</p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>Provide and maintain the Service;</li>
                    <li>Secure your account and integrations;</li>
                    <li>Improve functionality and user experience.</li>
                  </ul>

                  <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">6.4 Data Retention</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We retain your data only for as long as necessary to provide the Service. When you delete your account, we delete or anonymize your personal data within a reasonable timeframe, except where retention is required by law.
                  </p>

                  <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">6.5 Data Sharing</h3>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    We do not sell or share your personal data with third parties for marketing purposes. Data may be shared with:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>Trusted third-party processors that support our Service (e.g., hosting providers);</li>
                    <li>Third-party APIs you explicitly connect.</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    All processors are bound by GDPR-compliant data processing agreements.
                  </p>

                  <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">6.6 Your Rights (GDPR)</h3>
                  <p className="text-gray-700 leading-relaxed mb-4">Under GDPR, you have the right to:</p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>Access your personal data;</li>
                    <li>Rectify inaccurate or incomplete data;</li>
                    <li>Erase your data ("right to be forgotten");</li>
                    <li>Restrict or object to processing;</li>
                    <li>Port your data to another service.</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    To exercise these rights, contact us at <a href="mailto:privacy@area.com" className="text-[#573280] hover:underline font-medium">privacy@area.com</a>.
                  </p>

                  <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">6.7 Data Transfers</h3>
                  <p className="text-gray-700 leading-relaxed">
                    If your data is transferred outside the EU/EEA, we ensure it is protected through appropriate safeguards (e.g., Standard Contractual Clauses).
                  </p>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    For more details, please refer to our <Link href="/privacy-policy" className="text-[#573280] hover:underline font-medium">Privacy Policy</Link>.
                  </p>
                </section>

                {/* Section 7 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Acceptable Use</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">You agree not to:</p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>Use the Service for unlawful, abusive, or fraudulent purposes;</li>
                    <li>Attempt to access other users' accounts or data;</li>
                    <li>Reverse engineer or exploit the Service;</li>
                    <li>Interfere with Service operation or security.</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    Violation of these rules may result in suspension or termination of your account.
                  </p>
                </section>

                {/* Section 8 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Intellectual Property</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    All rights in the Service, including its software, design, and trademarks, are owned by Area or its licensors.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    You are granted a limited, revocable, non-transferable licence to use the Service according to these Terms.
                  </p>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    You may not copy, modify, or redistribute any part of the Service without our prior written consent.
                  </p>
                </section>

                {/* Section 9 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Termination</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">You may delete your account at any time.</p>
                  <p className="text-gray-700 leading-relaxed mb-4">We may suspend or terminate your access if:</p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>You violate these Terms;</li>
                    <li>We are required by law to do so;</li>
                    <li>Continued use would risk security or service integrity.</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">
                    Upon termination, we delete your personal data in accordance with GDPR retention principles.
                  </p>
                </section>

                {/* Section 10 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Disclaimer of Warranties</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    The Service is provided "as is" and "as available". We make no warranties that:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>The Service will be uninterrupted, error-free, or secure;</li>
                    <li>Workflows will perform as intended under all circumstances.</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-4">You use the Service at your own risk.</p>
                </section>

                {/* Section 11 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Limitation of Liability</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">To the maximum extent permitted by law:</p>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Area and its affiliates, employees, and partners shall not be liable for any direct, indirect, incidental, consequential, or special damages arising from or related to your use of the Service.
                  </p>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    This includes, without limitation, damages for loss of profits, data, goodwill, or other intangible losses, even if we have been advised of the possibility of such damages.
                  </p>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Because Area is provided free of charge, you agree that your sole and exclusive remedy for any dispute with us is to stop using the Service.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    Nothing in this section limits or excludes liability that cannot be limited or excluded under applicable law (for example, liability for intentional misconduct or gross negligence).
                  </p>
                </section>

                {/* Section 12 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Indemnification</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    You agree to indemnify and hold harmless Area and its affiliates from any claims, damages, or liabilities resulting from:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700">
                    <li>Your use or misuse of the Service;</li>
                    <li>Your violation of these Terms;</li>
                    <li>Your breach of any third-party terms.</li>
                  </ul>
                </section>

                {/* Section 13 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">13. Modifications</h2>
                  <p className="text-gray-700 leading-relaxed">
                    We may modify these Terms or the Service at any time. If changes are material, we will notify you via email or within the app. Continued use after changes constitutes acceptance of the new Terms.
                  </p>
                </section>

                {/* Section 14 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">14. Governing Law</h2>
                  <p className="text-gray-700 leading-relaxed">These Terms are governed by the laws of France.</p>
                </section>

                {/* Section 15 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">15. Contact Information</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    For any questions, concerns, or data protection requests, contact us at:
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    📧 <a href="mailto:areasupport@google.com" className="text-[#573280] hover:underline font-medium">areasupport@google.com</a>
                  </p>
                </section>
              </div>
            </CardContent>
          </Card>

          {/* Back to Home Button */}
          <div className="mt-8 text-center">
            <Link href="/">
              <Button className="bg-[#573280] hover:bg-[#23022E] text-white">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 mt-12">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center text-sm">
            <p>© {new Date().getFullYear()} AREA. All rights reserved.</p>
            <div className="flex justify-center gap-4 mt-4">
              <Link href="/legal-notices" className="hover:text-white transition-colors">Legal Notices</Link>
              <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms</Link>
              <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy</Link>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}

