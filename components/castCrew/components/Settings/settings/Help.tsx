import { Card } from "../../ui/card";
import { Button } from "../../ui/button";
import { Textarea } from "../../ui/textarea";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../ui/accordion";
import { MessageSquare, Mail, FileText, Send, HelpCircle } from "lucide-react";

export function Help() {
  const faqs = [
    {
      question: "How do I update my profile information?",
      answer:
        "Go to Settings > Edit Profile to update your name, bio, role, skills, and other profile details. Don't forget to click \"Save Changes\" when you're done.",
    },
    {
      question: "How can producers and casting directors find me?",
      answer:
        "Make sure your profile is set to public in Privacy settings. Keep your profile complete with a professional photo, detailed bio, and showcase your best work in your portfolio. Verified producers can search by role, location, and skills.",
    },
    {
      question: "What payment methods are accepted?",
      answer:
        "We accept all major credit cards (Visa, Mastercard, American Express), UPI payments, and net banking. You can add or manage payment methods in the Billing section.",
    },
    {
      question: "How do I cancel my subscription?",
      answer:
        'You can cancel your subscription anytime from Settings > Billing. Click on your current plan and select "Cancel Subscription". You\'ll retain access until the end of your billing period.',
    },
    {
      question: "Can I integrate with other platforms?",
      answer:
        "Yes! We support integrations with IMDb, Instagram, Google Calendar, and LinkedIn. Visit Settings > Integrations to connect your accounts.",
    },
    {
      question: "How do I report inappropriate content or behavior?",
      answer:
        'Click the three-dot menu on any content or profile and select "Report". Our moderation team will review your report within 24 hours.',
    },
    {
      question: "Is my personal information secure?",
      answer:
        "Absolutely. We use industry-standard encryption and security measures to protect your data. Your email and payment information are never shared with third parties. Learn more in our Privacy Policy.",
    },
    {
      question: "How do I delete my account?",
      answer:
        "Go to Settings > Account & Security and scroll to the Danger Zone. You can either deactivate (temporary) or permanently delete your account. Note that deletion is irreversible.",
    },
  ];

  return (
    <div className="max-w-4xl space-y-6">
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-[#EFF6FF] rounded-full flex items-center justify-center mb-3">
              <MessageSquare className="w-6 h-6 text-[#2563EB]" />
            </div>
            <h4
              className="text-[#111827] mb-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
            >
              Live Chat
            </h4>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Chat with our support team
            </p>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-[#F3E8FF] rounded-full flex items-center justify-center mb-3">
              <Mail className="w-6 h-6 text-[#7C3AED]" />
            </div>
            <h4
              className="text-[#111827] mb-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
            >
              Email Support
            </h4>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              support@filmcrew.com
            </p>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-[#FEF3C7] rounded-full flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-[#D97706]" />
            </div>
            <h4
              className="text-[#111827] mb-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
            >
              Documentation
            </h4>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Browse our help center
            </p>
          </div>
        </Card>
      </div>

      {/* FAQ */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <HelpCircle className="w-5 h-5 text-[#2563EB]" />
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Frequently Asked Questions
          </h3>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="border-[#E5E7EB]"
            >
              <AccordionTrigger
                className="text-[#111827] hover:text-[#2563EB] text-left"
                style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
              >
                {faq.question}
              </AccordionTrigger>
              <AccordionContent
                className="text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>

      {/* Contact Form */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Send className="w-5 h-5 text-[#2563EB]" />
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Send Us Feedback
          </h3>
        </div>

        <p
          className="text-sm text-[#6B7280] mb-4"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Have a suggestion or found a bug? Let us know and we'll get back to
          you within 24 hours.
        </p>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="name"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Name
              </Label>
              <Input
                id="name"
                placeholder="Your name"
                defaultValue="Jane Doe"
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-[#111827]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                defaultValue="jane.doe@example.com"
                className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="subject"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Subject
            </Label>
            <Input
              id="subject"
              placeholder="Brief description of your message"
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB]"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="message"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Message
            </Label>
            <Textarea
              id="message"
              placeholder="Tell us more about your feedback or issue..."
              className="rounded-md border-[#E5E7EB] focus:border-[#2563EB] min-h-[120px]"
            />
          </div>

          <Button
            className="bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-lg"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            <Send className="w-4 h-4 mr-2" />
            Send Message
          </Button>
        </div>
      </Card>

      {/* Legal Links */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h3
          className="text-[#111827] mb-4"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Legal & Policies
        </h3>
        <div className="flex flex-wrap gap-4">
          <a
            href="#"
            className="text-[#2563EB] hover:underline"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Terms of Service
          </a>
          <span className="text-[#E5E7EB]">•</span>
          <a
            href="#"
            className="text-[#2563EB] hover:underline"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Privacy Policy
          </a>
          <span className="text-[#E5E7EB]">•</span>
          <a
            href="#"
            className="text-[#2563EB] hover:underline"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Cookie Policy
          </a>
          <span className="text-[#E5E7EB]">•</span>
          <a
            href="#"
            className="text-[#2563EB] hover:underline"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Community Guidelines
          </a>
          <span className="text-[#E5E7EB]">•</span>
          <a
            href="#"
            className="text-[#2563EB] hover:underline"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Acceptable Use Policy
          </a>
        </div>
      </Card>
    </div>
  );
}
