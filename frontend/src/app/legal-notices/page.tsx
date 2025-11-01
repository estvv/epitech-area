"use client"

import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function LegalNoticesPage() {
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
              Mentions Légales / Legal Notices
            </h1>
            <p className="text-lg text-gray-600">
              Legal information about AREA
            </p>
          </div>

          {/* Legal Content */}
          <Card className="border-2 border-gray-200 shadow-lg">
            <CardContent className="p-8 md:p-12">
              <div className="prose prose-gray max-w-none">
                {/* Introduction */}
                <div className="mb-8">
                  <p className="text-gray-700 leading-relaxed">
                    In compliance with applicable law, this page provides legal information about the AREA service and website.
                  </p>
                </div>

                {/* Section 1 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Website Publisher</h2>
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <p className="text-gray-700 leading-relaxed mb-2">
                      <strong>Company Name:</strong> AREA
                    </p>
                    <p className="text-gray-700 leading-relaxed mb-2">
                      <strong>Type:</strong> Workflow Automation Platform
                    </p>
                    <p className="text-gray-700 leading-relaxed mb-2">
                      <strong>Contact Email:</strong> <a href="mailto:areasupport@google.com" className="text-[#573280] hover:underline">areasupport@google.com</a>
                    </p>
                    <p className="text-gray-700 leading-relaxed">
                      <strong>Data Protection Officer:</strong> <a href="mailto:privacy@area.com" className="text-[#573280] hover:underline">privacy@area.com</a>
                    </p>
                  </div>
                </section>

                {/* Section 2 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Website Hosting</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    The AREA website and services are hosted by a professional hosting provider. For security and performance reasons, specific hosting details are available upon request.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    All hosting infrastructure complies with GDPR requirements and applicable data protection regulations.
                  </p>
                </section>

                {/* Section 3 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Intellectual Property</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    All content on this website, including but not limited to text, graphics, logos, images, software, and design, is the exclusive property of AREA or its licensors and is protected by intellectual property laws.
                  </p>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    The AREA name, logo, and all related marks are trademarks of AREA. Use of these marks without prior written permission is strictly prohibited.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    Users are granted a limited, non-exclusive, non-transferable license to access and use the Service for personal or internal business purposes in accordance with our <Link href="/terms-and-conditions" className="text-[#573280] hover:underline font-medium">Terms and Conditions</Link>.
                  </p>
                </section>

                {/* Section 4 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Personal Data Protection</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    AREA is committed to protecting your personal data and privacy in accordance with:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                    <li>Regulation (EU) 2016/679 (General Data Protection Regulation - GDPR)</li>
                    <li>French Data Protection Act (Loi Informatique et Libertés)</li>
                    <li>All applicable local data protection regulations</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    For detailed information about how we collect, use, and protect your personal data, please refer to our <Link href="/privacy-policy" className="text-[#573280] hover:underline font-medium">Privacy Policy</Link>.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    You have the right to access, rectify, erase, restrict processing, object to processing, and port your personal data. To exercise these rights, contact us at <a href="mailto:privacy@area.com" className="text-[#573280] hover:underline font-medium">privacy@area.com</a>.
                  </p>
                </section>

                {/* Section 5 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Cookies and Tracking Technologies</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    AREA uses cookies and similar technologies to:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                    <li>Maintain user sessions and authentication</li>
                    <li>Remember user preferences</li>
                    <li>Improve service functionality and performance</li>
                    <li>Analyze usage patterns (anonymous statistics only)</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    <strong>Essential cookies:</strong> Required for the Service to function properly. These cannot be disabled.
                  </p>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    <strong>Analytics cookies:</strong> Help us understand how users interact with our Service. These are used only with your consent.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    You can manage your cookie preferences in your browser settings. However, disabling certain cookies may affect Service functionality.
                  </p>
                </section>

                {/* Section 6 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Third-Party Services</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    AREA integrates with various third-party services (e.g., Google, GitHub, Slack, Spotify). When you connect these services:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                    <li>You are redirected to the third-party's authentication page</li>
                    <li>You grant AREA permission to access specific data from these services</li>
                    <li>These integrations are governed by the third party's terms of service and privacy policy</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed">
                    AREA is not responsible for the practices, content, or policies of third-party services. We recommend reviewing their terms before connecting them to AREA.
                  </p>
                </section>

                {/* Section 7 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Liability and Disclaimers</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    AREA strives to provide accurate, reliable, and secure services. However:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                    <li>The Service is provided "as is" without warranties of any kind</li>
                    <li>We cannot guarantee uninterrupted or error-free operation</li>
                    <li>We are not liable for damages resulting from third-party service outages or behavior</li>
                    <li>Users are responsible for backing up their workflow configurations</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed">
                    For full details on liability limitations, please refer to our <Link href="/terms-and-conditions" className="text-[#573280] hover:underline font-medium">Terms and Conditions</Link>.
                  </p>
                </section>

                {/* Section 8 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">8. User-Generated Content</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Users may create and configure workflows that process data from various sources. Users are solely responsible for:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
                    <li>The legality and appropriateness of their workflow configurations</li>
                    <li>Ensuring they have rights to process the data used in their workflows</li>
                    <li>Compliance with applicable laws and third-party terms of service</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed">
                    AREA reserves the right to suspend or terminate accounts that violate our Terms or engage in illegal activities.
                  </p>
                </section>

                {/* Section 9 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Applicable Law and Jurisdiction</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    These legal notices and the use of the AREA service are governed by French law.
                  </p>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Any dispute arising from the use of the Service shall be subject to the exclusive jurisdiction of French courts, unless otherwise required by applicable consumer protection laws.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    EU users may also file complaints with their local data protection authority regarding data protection matters.
                  </p>
                </section>

                {/* Section 10 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Reporting Violations</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    If you become aware of any content or activity on AREA that violates applicable laws or our Terms of Service, please report it immediately to:
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    📧 <a href="mailto:areasupport@google.com" className="text-[#573280] hover:underline font-medium">areasupport@google.com</a>
                  </p>
                </section>

                {/* Section 11 */}
                <section className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Updates to Legal Notices</h2>
                  <p className="text-gray-700 leading-relaxed">
                    AREA reserves the right to update these legal notices at any time. Material changes will be communicated to users via email or through the Service. We encourage you to review this page periodically to stay informed about our legal obligations and your rights.
                  </p>
                </section>

                {/* Contact Section */}
                <section className="mb-8 bg-gradient-to-br from-[#573280]/5 to-[#23022E]/5 p-6 rounded-lg border-2 border-[#573280]/10">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    For any questions regarding these legal notices or our legal practices:
                  </p>
                  <div className="space-y-2">
                    <p className="text-gray-700">
                      <strong>General Inquiries:</strong> <a href="mailto:areasupport@google.com" className="text-[#573280] hover:underline font-medium">areasupport@google.com</a>
                    </p>
                    <p className="text-gray-700">
                      <strong>Privacy & Data Protection:</strong> <a href="mailto:privacy@area.com" className="text-[#573280] hover:underline font-medium">privacy@area.com</a>
                    </p>
                  </div>
                </section>

                {/* Last Updated */}
                <div className="text-center pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    Last Updated: 29/10/2025
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Navigation Links */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link href="/terms-and-conditions">
              <Card className="border-2 border-gray-200 hover:border-[#573280] transition-all cursor-pointer h-full">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Terms and Conditions</h3>
                  <p className="text-gray-600">Read our complete terms of service</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/">
              <Card className="border-2 border-gray-200 hover:border-[#573280] transition-all cursor-pointer h-full">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Back to Home</h3>
                  <p className="text-gray-600">Return to the AREA homepage</p>
                </CardContent>
              </Card>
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

