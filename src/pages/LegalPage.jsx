import { useParams, useNavigate } from "react-router-dom";
import { getPageById } from "../services/firebase/firestore/pageService";
import { useQuery } from "@tanstack/react-query";
import { BusinessCTA, SystemState, SEO, Loader } from "../components";
import ErrorImg from '../assets/error.png';
import AboutPage from "./About/AboutPage.jsx";

const INTERNAL_DOC_REWRITES = [
  [/href=(["'])\/terms\/?\1/gi, 'href="/docs/terms_service"'],
  [/href=(["'])\/listing[-_]policy\/?\1/gi, 'href="/docs/listing_policy"'],
  [/href=(["'])\/contact[-_]us\/?\1/gi, 'href="/docs/contact_us"'],
  [/href=(["'])\/privacy[-_]policy\/?\1/gi, 'href="/docs/privacy_policy"'],
  [/href=(["'])\/community[-_]guidelines\/?\1/gi, 'href="/docs/community_guidelines"'],
  [/href=(["'])\/safety\/?\1/gi, 'href="/docs/safety"'],
];

/* ──────────────────────────────────────────────────────────────
   Sanitize Document Content
   1. Strips rogue <style>...</style> blocks so embedded CSS
      never leaks into the global DOM (breaking Header/Footer/links).
   2. Extracts the inner content from <body> or strips <html> wrappers.
   3. Strips internal duplicate <header>...</header> with <h1>.
   4. Normalizes unprefixed internal policy links & placeholder emails.
─────────────────────────────────────────────────────────────── */
function sanitizeDocumentContent(htmlString) {
  if (!htmlString || typeof htmlString !== 'string') return '';

  let sanitized = htmlString;

  // 1. Remove rogue <style> tags so embedded CSS never leaks into the global DOM
  sanitized = sanitized.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  // 2. Extract content inside <body> if a full HTML document was saved
  const bodyMatch = sanitized.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    sanitized = bodyMatch[1];
  } else {
    // Strip <!doctype>, <html>, <head>...</head>, </html>
    sanitized = sanitized
      .replace(/<!doctype[^>]*>/gi, '')
      .replace(/<html\b[^>]*>/gi, '')
      .replace(/<\/html>/gi, '')
      .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, '')
      .replace(/<body\b[^>]*>/gi, '')
      .replace(/<\/body>/gi, '');
  }

  // 3. Remove duplicate internal <header>...</header> with <h1> to avoid double title
  sanitized = sanitized.replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, '');

  // 4. Normalize legacy internal doc URLs missing the /docs/ prefix
  for (const [pattern, replacement] of INTERNAL_DOC_REWRITES) {
    sanitized = sanitized.replace(pattern, replacement);
  }

  // 5. Replace leftover placeholder email & trim trailing space before punctuation inside mailto links
  sanitized = sanitized
    .replace(/support@NeedMet\.example/gi, 'official.drawt@gmail.com')
    .replace(/(<a\b[^>]*href=["']mailto:[^"']+["'][^>]*>[^<]*?)\s+(<\/a>)/gi, '$1$2');

  return sanitized.trim();
}

function LegalPage() {
  const { legalDocument } = useParams();
  const navigate = useNavigate();
  const isAbout = legalDocument === 'about_us';
  const isContact = legalDocument === 'contact_us';

  const { data: page, isLoading: loading } = useQuery({
    queryKey: ['docs', legalDocument],
    queryFn: () => getPageById(legalDocument),
    enabled: !!legalDocument && !isAbout,
  });

  // If viewing About Us, render the dedicated, rich AboutPage (after all hooks)
  if (isAbout) {
    return <AboutPage />;
  }

  const canonicalUrl = legalDocument ? `https://needmet.in/docs/${legalDocument}` : undefined;

  const handleProseClick = (e) => {
    const anchor = e.target.closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (href && href.startsWith('/docs/')) {
      e.preventDefault();
      navigate(href);
    }
  };

  if (loading) {
    return (
      <>
        <SEO canonicalUrl={canonicalUrl} />
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 bg-[#f8faf9]">
          <Loader text="Loading document..." />
        </div>
      </>
    );
  }

  if (!page) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4 bg-[#f8faf9]">
        <SystemState
          imageSrc={ErrorImg}
          imageAlt="Document unavailable"
          title="OOPS! Something Went"
          highlight="Wrong"
          message="We couldn't load the content right now. Please check your connection and try again later."
          actionType="refresh"
          actionLabel="Try Again"
        />
      </div>
    );
  }

  const cleanContent = sanitizeDocumentContent(page?.content);

  return (
    <>
      <SEO 
        title={`${page.title} | NeedMet`}
        description={`Read our official ${page.title} document. Understand our community guidelines, listing policies, and terms of service.`}
        canonicalUrl={canonicalUrl}
      />

      <div className="min-h-screen bg-[#f8faf9] py-8 sm:py-12 px-4 sm:px-6 font-primary">
        <div className="max-w-4xl mx-auto">
          
          {/* Header Card */}
          <div className="bg-white border border-border/80 rounded-2xl p-6 sm:p-8 shadow-sm mb-6 text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-surface text-primary text-xs font-bold mb-3">
              <i className={`fa-solid ${isContact ? 'fa-envelope-open-text' : 'fa-file-shield'} text-xs`}></i>
              {isContact ? 'Contact & Support' : 'Official Policy'}
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-text m-0">
              {page.title}
            </h1>
            <p className="text-xs sm:text-sm text-text-secondary mt-2 m-0">
              {isContact ? 'Get in touch with the NeedMet team' : 'NeedMet Community & Platform Standards'}
            </p>
          </div>

          {/* Document Content Card */}
          <div className="bg-white border border-border/80 rounded-2xl p-6 sm:p-10 shadow-sm">
            <div
              className="legal-doc-prose"
              onClick={handleProseClick}
              dangerouslySetInnerHTML={{
                __html: cleanContent,
              }}
            />
          </div>

        </div>
      </div>

      <BusinessCTA />
    </>
  );
}

export default LegalPage;