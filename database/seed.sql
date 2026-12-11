-- Stratascend Analytics — seed data (demo content, replace via the admin CMS).
-- Import into the same database as schema.sql (select it in phpMyAdmin, or `mysql ... DB_NAME < seed.sql`).
--
-- No admin user is seeded (a password published in the repo would be a standing backdoor).
-- After importing, create your admin with a password only you know:
--   cd backend && npm run create-admin -- --email you@example.com --name "Your Name"
-- (you will be prompted for the password).

INSERT INTO settings (`key`, value, updated_by) VALUES
  ('site', JSON_OBJECT(
    'name', 'Stratascend Analytics',
    'tagline', 'Elevating Strategy, Empowering Growth',
    'defaultTheme', 'light',
    'contactEmail', 'hello@stratascendanalytics.com',
    'phone', '+2349014506008',
    'address', '3, Daniella Close, Elikpokwuodu, Port Harcourt, Nigeria',
    'socials', JSON_OBJECT('facebook', '', 'twitter', '', 'youtube', '')
  ), NULL),
  ('paystack', JSON_OBJECT('publicKey', 'pk_test_replace_me', 'currency', 'NGN'), NULL),
  ('header', JSON_OBJECT('ctaLabel', 'Get a Quote', 'ctaHref', '/contact'), NULL),
  ('footer', JSON_OBJECT('copyright', 'Stratascend Analytics'), NULL);

-- Pages (type=page) + blog posts (type=post)
INSERT INTO pages (title, slug, type, content_html, excerpt, meta_title, meta_desc, published, created_by) VALUES
  ('Home', 'home', 'page',
   '<h1>Elevating Strategy, Empowering Growth</h1><p>We merge strategic thinking with AI-powered analytics to unlock growth opportunities for your business.</p>',
   'Data analytics as a service, BI, dashboards, predictive analytics and training.',
   'Stratascend Analytics — Home', 'Data analytics as a service, BI, dashboards and training for growing businesses.', 1, NULL),
  ('About', 'about', 'page',
   '<h1>About Us</h1><p>We are your growth partners, harnessing data, technology and strategy to turn challenges into opportunities.</p><h2>Core values</h2><ul><li>Excellence</li><li>Insight</li><li>Collaboration</li><li>Innovation</li><li>Timeliness</li></ul>',
   'More than a digital agency — your growth partners.',
   'About — Stratascend Analytics', 'Our story, vision, mission and core values.', 1, NULL),
  ('Services', 'services', 'page',
   '<h1>Services — Insights that Drive Action</h1><p>DAaaS, Business Intelligence, Data Visualization, Predictive Analytics, Web and Software Development, Digital Transformation, Training, Dashboard Templates.</p>',
   'Eight ways we turn data into decisions.',
   'Services — Stratascend Analytics', 'Analytics as a service, BI, dashboards, predictive analytics, web and software development and training.', 1, NULL),
  ('Contact', 'contact', 'page',
   '<h1>Contact</h1><p>3, Daniella Close, Elikpokwuodu, Port Harcourt · +234 901 450 6008</p>',
   'We are here to help.',
   'Contact — Stratascend Analytics', 'Get a quote or schedule a call with Stratascend Analytics.', 1, NULL),
  ('Terms of Service', 'terms', 'page', '<p>These Terms of Service ("Terms") explain how Stratascend Analytics ("Stratascend", "we", "us") provides its website, training, analytics services and digital products. By using our website, enrolling in a training, buying a product or engaging us for a project, you agree to these Terms. If you are acting for a company or organisation, you confirm that you are authorised to accept them on its behalf.</p>

<h2>1. Who we are</h2>
<p>Stratascend Analytics is a data analytics, business intelligence and training company based in Port Harcourt, Nigeria. We operate mainly <strong>virtually and remotely</strong>, serving clients online wherever they are.</p>

<h2>2. Our services</h2>
<ul>
  <li><strong>Training and capacity building</strong>: one-on-one sessions, corporate and group training, and self-paced learning.</li>
  <li><strong>Analytics services</strong>: data analytics as a service, business intelligence, dashboards and data visualisation, and predictive analytics.</li>
  <li><strong>Web and software development</strong>: websites, web applications and other software built for clients.</li>
  <li><strong>Digital products</strong>: templates, ebooks and software products sold or offered through this website.</li>
</ul>

<h2>3. How we deliver: remote first</h2>
<p>Unless we agree otherwise in writing, all training and services are delivered <strong>online</strong>, for example through live video sessions, email, shared files and online collaboration tools. You are responsible for having a suitable device, a stable internet connection and access to the meeting or collaboration tools we use.</p>
<p><strong>Physical (in-person) training is available on request only.</strong> It must be agreed in writing before it is confirmed, including the venue, dates, number of participants and fees. Travel, accommodation, venue and logistics costs for in-person training are charged in addition to the training fee unless the written agreement says otherwise.</p>

<h2>4. Analytical tools and software licences</h2>
<p>Our training and analytics work uses <strong>Microsoft Excel, Microsoft Power BI and Tableau</strong>.</p>
<ul>
  <li>You are responsible for obtaining and paying for your own licences for these tools (for example Microsoft 365, Power BI Pro or a Tableau licence) unless we agree in writing to provide them. Free editions may be enough for some training; we will tell you what a course or project needs.</li>
  <li>Some features, such as sharing reports online or scheduled data refresh, may need paid licences or particular account settings controlled by your organisation.</li>
  <li>Microsoft, Excel and Power BI are trademarks of Microsoft Corporation. Tableau is a trademark of Salesforce, Inc. Stratascend Analytics is independent and is not affiliated with, endorsed by or sponsored by these companies.</li>
  <li>These tools are provided by third parties. Their features, prices and availability can change, and we are not responsible for such changes or for outages of third-party services.</li>
</ul>

<h2>5. Training</h2>
<ul>
  <li><strong>Enrolment.</strong> A place in a scheduled training is confirmed once payment is received. Seats are limited and allocated in order of payment.</li>
  <li><strong>Schedules.</strong> Dates and times are shown in West Africa Time (WAT) unless stated otherwise. We may reschedule a session for reasons beyond our control; if we do, we will tell you as early as possible and offer another date.</li>
  <li><strong>Corporate and group training</strong> follows the scope, dates and fees set out in our written proposal or quote.</li>
  <li><strong>Training materials</strong> (slides, exercise files, templates and recordings, where provided) are for your own learning, or your organisation''s internal use for corporate training. They may not be shared publicly, resold or used to run training for others.</li>
  <li><strong>Recordings.</strong> Live sessions may be recorded for participants'' later review. Please tell us beforehand if you do not wish to appear in a recording.</li>
  <li><strong>Conduct.</strong> We may remove a participant who disrupts a session or behaves abusively, without a refund.</li>
</ul>

<h2>6. Projects and consulting work</h2>
<ul>
  <li>The scope, deliverables, timeline and fees of each project are set out in a written proposal, quote or agreement, which forms part of these Terms.</li>
  <li>You agree to provide the data, access, information and feedback we reasonably need, on time. Delays in providing these may delay delivery.</li>
  <li>Changes to the agreed scope may change the fee and timeline. We will confirm any such change with you in writing before doing the extra work.</li>
</ul>

<h2>7. Your data and confidentiality</h2>
<ul>
  <li>You keep ownership of all data you share with us. We use it only to deliver the service you engaged us for.</li>
  <li>We keep your data and business information confidential and do not share it with third parties except where needed to deliver the service (for example a cloud tool you asked us to use) or where required by law.</li>
  <li>You confirm that you have the right to share the data you give us, including any personal data, and that sharing it with us does not break any law or agreement.</li>
  <li>When an engagement ends, we will return or delete your data on request, unless we are required by law to keep it.</li>
  <li>How we handle personal information is explained in our <a href="/privacy">Privacy Policy</a>.</li>
</ul>

<h2>8. Digital products</h2>
<ul>
  <li>Templates, ebooks and other downloads are licensed, not sold. Your purchase gives you a non-exclusive licence to use them for your own work or your organisation''s internal purposes.</li>
  <li>You may not resell, share, publish or redistribute the files, or include them in products you sell, without our written permission.</li>
  <li>Download links are provided after payment. Please download and keep your files safe; contact us if a link stops working.</li>
  <li>Some of our software products (such as web or desktop applications) are run on their own websites and may have their own terms. Where they do, those terms apply to your use of that product.</li>
</ul>

<h2>9. Prices and payment</h2>
<ul>
  <li>Prices are shown in Nigerian Naira (NGN) unless another currency is stated.</li>
  <li>Online payments are processed securely by Paystack. We do not see or store your full card details.</li>
  <li>Training and digital products must be paid for in full before access is given, unless we agree otherwise in writing.</li>
  <li>Project work is invoiced as set out in the proposal or agreement, which may include a deposit before work begins.</li>
</ul>

<h2>10. Cancellations and refunds</h2>
<ul>
  <li><strong>Scheduled training: cancelled by you.</strong> If you cancel at least 7 days before the start date, you may choose a full refund or a transfer to a later date. If you cancel less than 7 days before the start, you may transfer to a later date but no refund is given. No refund is given for missed sessions.</li>
  <li><strong>Training cancelled by us.</strong> If we cancel a training and cannot offer a suitable new date, you will receive a full refund.</li>
  <li><strong>Digital products</strong> are non-refundable once the download has been made available, except where a file is faulty and we are unable to replace it.</li>
  <li><strong>Projects</strong> may be cancelled as set out in the proposal or agreement. Work completed up to the date of cancellation remains payable.</li>
  <li>Approved refunds are made to the original payment method.</li>
</ul>

<h2>11. Intellectual property</h2>
<ul>
  <li>Our website, course content, training materials, templates and methods remain the property of Stratascend Analytics.</li>
  <li>Deliverables created specifically for you in a project (for example a custom dashboard or report) become yours once paid for in full, unless the agreement says otherwise.</li>
  <li>We may reuse our general knowledge, skills and non-confidential techniques in other work. We will only name you or show your work as an example with your permission.</li>
</ul>

<h2>12. Analytics results</h2>
<p>Our analyses, dashboards, forecasts and recommendations are meant to support your decisions. They depend on the quality and completeness of the data provided, and forecasts are estimates, not guarantees. Decisions made using our work remain your responsibility.</p>

<h2>13. Using our website</h2>
<p>You agree not to misuse this website, including by attempting to gain unauthorised access, disrupting it, or using it for anything unlawful. Our website may link to other websites; we are not responsible for their content or practices.</p>

<h2>14. Limitation of liability</h2>
<p>To the extent permitted by law, we are not liable for indirect or consequential losses, such as loss of profit, business or data, arising from our services or website. Our total liability for any claim relating to a service or product is limited to the amount you paid us for that specific service or product. Nothing in these Terms limits liability that cannot be limited by law.</p>

<h2>15. Changes to these Terms</h2>
<p>We may update these Terms from time to time. The date at the top of this page shows when they last changed. Changes do not affect training, products or projects already paid for or agreed in writing.</p>

<h2>16. Governing law</h2>
<p>These Terms are governed by the laws of the Federal Republic of Nigeria. If a dispute arises, we will first try to resolve it with you in good faith; if that fails, it may be referred to the courts of Nigeria.</p>

<h2>17. Contact us</h2>
<p>Questions about these Terms? Email <a href="mailto:hello@stratascendanalytics.com">hello@stratascendanalytics.com</a>, call <a href="tel:+2349014506008">+234 901 450 6008</a>, or use our <a href="/contact">contact form</a>.</p>', 'Last updated: 9 December 2026', 'Terms of Service — Stratascend Analytics', 'How Stratascend Analytics provides remote training, analytics services and digital products.', 1, NULL),
  ('Privacy Policy', 'privacy', 'page', '<p>This Privacy Policy explains what personal information Stratascend Analytics ("Stratascend", "we", "us") collects, why we collect it, how we protect it and the choices you have. It applies to our website, our training and our analytics and development services. We handle personal data in line with the <strong>Nigeria Data Protection Act 2023</strong> and related regulations.</p>

<h2>1. Who is responsible for your data</h2>
<p>Stratascend Analytics, Port Harcourt, Nigeria, is responsible for the personal data described in this policy. We operate mainly online, so most of our contact with you happens through this website, email and video calls. You can reach us about privacy at <a href="mailto:hello@stratascendanalytics.com">hello@stratascendanalytics.com</a>.</p>

<h2>2. What we collect</h2>
<h3>Information you give us</h3>
<ul>
  <li><strong>Contact form and enquiries:</strong> your name, email address, subject and message. Contact form messages are sent to our inbox by email; they are not stored in our website''s database.</li>
  <li><strong>Purchases and training enrolment:</strong> your email address, your name (optional), what you bought or enrolled in, the amount and an order reference.</li>
  <li><strong>Payment details:</strong> card and bank details are entered on Paystack''s secure checkout and processed by Paystack. <strong>We never see or store your full card details.</strong> We receive confirmation of whether a payment succeeded.</li>
  <li><strong>Training participation:</strong> for live and corporate training, the names and email addresses of participants, attendance, and any questions or exercise files you share during a session. Live sessions may be recorded (see section 6).</li>
  <li><strong>Project information:</strong> contact details of the people we work with, and any data you share with us for a project (see section 5).</li>
</ul>
<h3>Information collected automatically</h3>
<ul>
  <li><strong>Technical data:</strong> like all websites, our server and hosting provider receive your IP address and basic browser information when you visit. We use this briefly to keep the site secure, for example to block repeated abusive requests.</li>
  <li><strong>Browser storage:</strong> see section 7. We do <strong>not</strong> use advertising cookies, tracking pixels or third-party analytics.</li>
</ul>

<h2>3. How we use your information</h2>
<ul>
  <li>To reply to your enquiries and send quotes or proposals.</li>
  <li>To process orders, deliver downloads and send receipts.</li>
  <li>To run training: confirming your seat, sending joining links and schedule updates, and sharing course materials.</li>
  <li>To deliver projects and services you have engaged us for.</li>
  <li>To keep financial records, meet our legal obligations, and prevent fraud and misuse of our website.</li>
  <li>To send news or offers, <strong>only if you have agreed</strong> to receive them. Every such email will let you unsubscribe.</li>
</ul>
<p>We rely on the following legal bases: performing a contract with you (orders, training and projects), your consent (marketing, recordings where needed), our legal obligations (tax and accounting records), and our legitimate interests in running and securing our business, where these are not outweighed by your rights.</p>

<h2>4. Who we share it with</h2>
<p>We <strong>do not sell</strong> your personal information. We share it only with service providers that help us run our business, and only as much as they need:</p>
<ul>
  <li><strong>Paystack</strong>, to process payments.</li>
  <li><strong>Our web hosting and email providers</strong>, which store our website and deliver our emails.</li>
  <li><strong>Video meeting and collaboration tools</strong>, used to deliver online training and projects.</li>
  <li><strong>Google Fonts</strong>, which supplies the fonts on our website; your browser contacts Google''s servers to load them, which shares your IP address with Google.</li>
  <li><strong>Authorities</strong>, where we are required to by law.</li>
</ul>
<p>Some of these providers may process data outside Nigeria. Where they do, we use reputable providers that protect personal data to a standard consistent with Nigerian data protection law.</p>

<h2>5. Data you share for analytics projects</h2>
<p>When you give us your organisation''s data to analyse or build dashboards with (for example in Microsoft Excel, Power BI or Tableau), you remain in control of it. We process it only on your instructions and only to deliver the agreed work. We keep it confidential, limit access to the people working on your project, and return or delete it when the engagement ends if you ask us to. Please share only the personal data the project needs, and anonymise it where you can.</p>

<h2>6. Training recordings</h2>
<p>Live online sessions may be recorded so participants can review them later. Recordings are shared only with participants of that training (or with your organisation, for corporate training) and are deleted within 90 days after the course ends unless we agree otherwise. Please tell us before a session if you would rather not appear in a recording; you can keep your camera off.</p>

<h2>7. Cookies and browser storage</h2>
<p>Our website uses only storage that is needed for it to work:</p>
<ul>
  <li><strong>Shopping cart:</strong> remembers the items in your cart on your device.</li>
  <li><strong>Theme preference:</strong> remembers whether you chose light or dark mode.</li>
  <li><strong>Admin sign-in:</strong> a secure cookie that keeps our own staff signed in to the site''s admin area. Visitors do not receive it.</li>
</ul>
<p>This information stays in your browser. You can clear it at any time in your browser settings; the site will still work, but your cart and theme choice will be reset.</p>

<h2>8. How long we keep it</h2>
<ul>
  <li><strong>Orders and payment records:</strong> for as long as Nigerian tax and accounting law requires, generally six years.</li>
  <li><strong>Enquiries and correspondence:</strong> for as long as needed to respond and follow up, and no longer than two years after our last contact unless you become a client.</li>
  <li><strong>Training records:</strong> for as long as needed to run the course and issue any certificates, then for up to two years.</li>
  <li><strong>Project data:</strong> until the engagement ends, then returned or deleted on request, unless the law requires us to keep it.</li>
</ul>

<h2>9. How we protect it</h2>
<p>Our website uses encrypted connections (HTTPS). Payments are handled by Paystack rather than on our servers. Staff passwords are stored in encrypted (hashed) form, and access to our admin area and client data is limited to people who need it. No method of transmission or storage is completely secure, but we work to protect your information and will notify you and the regulator of a serious breach where the law requires.</p>

<h2>10. Your rights</h2>
<p>Under the Nigeria Data Protection Act 2023 you have the right to:</p>
<ul>
  <li>ask for a copy of the personal data we hold about you;</li>
  <li>ask us to correct inaccurate or incomplete data;</li>
  <li>ask us to delete your data, where we no longer need it or have no legal reason to keep it;</li>
  <li>object to, or ask us to restrict, how we use your data;</li>
  <li>receive your data in a commonly used format to move it elsewhere;</li>
  <li>withdraw your consent at any time, where we rely on consent (for example, unsubscribing from marketing emails);</li>
  <li>complain to the <strong>Nigeria Data Protection Commission (NDPC)</strong> if you believe we have mishandled your data.</li>
</ul>
<p>To use any of these rights, email <a href="mailto:hello@stratascendanalytics.com">hello@stratascendanalytics.com</a>. We may need to confirm your identity first, and we will respond within the time the law allows.</p>

<h2>11. Children</h2>
<p>Our services are intended for adults and organisations. We do not knowingly collect personal data from children under 18 without the consent of a parent or guardian. If you believe a child has given us personal data, please contact us and we will delete it.</p>

<h2>12. Changes to this policy</h2>
<p>We may update this policy as our services or the law change. The date at the top of this page shows when it last changed. If we make a significant change, we will highlight it on this page.</p>

<h2>13. Contact us</h2>
<p>For any privacy question or request, email <a href="mailto:hello@stratascendanalytics.com">hello@stratascendanalytics.com</a>, call <a href="tel:+2349014506008">+234 901 450 6008</a>, or use our <a href="/contact">contact form</a>. You can also read our <a href="/terms">Terms of Service</a>.</p>', 'Last updated: 9 December 2026', 'Privacy Policy — Stratascend Analytics', 'How Stratascend Analytics collects, uses and protects your personal information.', 1, NULL),
  ('5 KPIs every SME should watch weekly', 'post-5-kpis-every-sme-should-watch-weekly', 'post',
   '<p>Placeholder article body. Edit in the admin CMS.</p>', 'A weekly KPI shortlist for small businesses.', 'Insights — Stratascend Analytics', 'Weekly KPIs for SMEs.', 1, NULL),
  ('From spreadsheet chaos to one dashboard', 'post-from-spreadsheet-chaos-to-one-dashboard', 'post',
   '<p>Placeholder article body. Edit in the admin CMS.</p>', 'Consolidate reporting into a single dashboard.', 'Insights — Stratascend Analytics', 'One dashboard to rule your reporting.', 1, NULL),
  ('Predictive analytics: a starter guide', 'post-predictive-analytics-a-starter-guide', 'post',
   '<p>Placeholder article body. Edit in the admin CMS.</p>', 'Forecasting basics for business teams.', 'Insights — Stratascend Analytics', 'Predictive analytics starter guide.', 1, NULL),
  ('Why dashboards beat gut feeling', 'post-why-dashboards-beat-gut-feeling', 'post',
   '<p>Placeholder article body. Edit in the admin CMS.</p>', 'Data-driven decisions made simple.', 'Insights — Stratascend Analytics', 'Why dashboards beat gut feeling.', 1, NULL);

-- 8 placeholder products (ebooks, templates, solutions)
INSERT INTO products (title, slug, description_html, price_cents, currency, type, category, tags, images, files, published) VALUES
  ('Sales Analytics Power BI Template', 'sales-analytics-power-bi-template',
   '<p>Pre-built Power BI sales dashboard: revenue, pipeline, conversion and cohort views.</p>', 1500000, 'NGN', 'template', 'Power BI',
   JSON_ARRAY('power-bi', 'sales', 'dashboard'), JSON_ARRAY('/uploads/placeholders/product-sales-pbi.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'sales-analytics.pbit', 'path', '/uploads/placeholders/sales-analytics.pbit')), 1),
  ('Marketing Funnel Excel Template', 'marketing-funnel-excel-template',
   '<p>Excel workbook to track funnel stages, drop-off and channel ROI.</p>', 900000, 'NGN', 'template', 'Excel',
   JSON_ARRAY('excel', 'marketing', 'funnel'), JSON_ARRAY('/uploads/placeholders/product-funnel-xlsx.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'marketing-funnel.xlsx', 'path', '/uploads/placeholders/marketing-funnel.xlsx')), 1),
  ('Inventory Tracker Excel Kit', 'inventory-tracker-excel-kit',
   '<p>Stock levels, reorder points and valuation in one workbook.</p>', 1200000, 'NGN', 'template', 'Excel',
   JSON_ARRAY('excel', 'inventory'), JSON_ARRAY('/uploads/placeholders/product-inventory.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'inventory-tracker.xlsx', 'path', '/uploads/placeholders/inventory-tracker.xlsx')), 1),
  ('HR Scorecard Power BI Template', 'hr-scorecard-power-bi-template',
   '<p>Headcount, attrition and performance KPIs for people teams.</p>', 1500000, 'NGN', 'template', 'Power BI',
   JSON_ARRAY('power-bi', 'hr'), JSON_ARRAY('/uploads/placeholders/product-hr-pbi.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'hr-scorecard.pbit', 'path', '/uploads/placeholders/hr-scorecard.pbit')), 1),
  ('The Data-Driven SME Playbook', 'the-data-driven-sme-playbook',
   '<p>Ebook: a practical guide to using data for everyday decisions in small businesses.</p>', 500000, 'NGN', 'ebook', 'Ebooks',
   JSON_ARRAY('ebook', 'sme', 'strategy'), JSON_ARRAY('/uploads/placeholders/product-playbook.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'data-driven-sme-playbook.pdf', 'path', '/uploads/placeholders/data-driven-sme-playbook.pdf')), 1),
  ('KPI Design Masterclass (Ebook)', 'kpi-design-masterclass-ebook',
   '<p>Ebook: choose metrics that actually move the business.</p>', 700000, 'NGN', 'ebook', 'Ebooks',
   JSON_ARRAY('ebook', 'kpi'), JSON_ARRAY('/uploads/placeholders/product-kpi.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'kpi-design-masterclass.pdf', 'path', '/uploads/placeholders/kpi-design-masterclass.pdf')), 1),
  ('Custom BI Dashboard (Solution)', 'custom-bi-dashboard-solution',
   '<p>We design and deliver a tailored BI dashboard for your data sources.</p>', 25000000, 'NGN', 'solution', 'Solutions',
   JSON_ARRAY('bi', 'custom', 'service'), JSON_ARRAY('/uploads/placeholders/product-custom-bi.png'), '[]', 1),
  ('Analytics Audit (Solution)', 'analytics-audit-solution',
   '<p>A structured audit of your data, reporting and decision workflows.</p>', 15000000, 'NGN', 'solution', 'Solutions',
   JSON_ARRAY('audit', 'service'), JSON_ARRAY('/uploads/placeholders/product-audit.png'), '[]', 1);

-- 6 resources: 2 Power BI, 2 Excel, 2 ebooks
INSERT INTO resources (title, slug, description_html, price_cents, currency, kind, tags, images, files, preview_url, published) VALUES
  ('Retail Performance Power BI Template', 'retail-performance-power-bi-template',
   '<p>Same-store sales, basket size and stock-out views for retailers.</p>', 1800000, 'NGN', 'powerbi',
   JSON_ARRAY('power-bi', 'retail'), JSON_ARRAY('/uploads/placeholders/res-retail.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'retail-performance.pbit', 'path', '/uploads/placeholders/retail-performance.pbit')),
   '/uploads/placeholders/res-retail-preview.png', 1),
  ('Executive KPI Power BI Template', 'executive-kpi-power-bi-template',
   '<p>One-page executive overview across finance, sales and operations.</p>', 2000000, 'NGN', 'powerbi',
   JSON_ARRAY('power-bi', 'executive'), JSON_ARRAY('/uploads/placeholders/res-exec.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'executive-kpi.pbit', 'path', '/uploads/placeholders/executive-kpi.pbit')),
   '/uploads/placeholders/res-exec-preview.png', 1),
  ('Budget vs Actual Excel Template', 'budget-vs-actual-excel-template',
   '<p>Monthly budget tracking with variance flags and charts.</p>', 800000, 'NGN', 'excel',
   JSON_ARRAY('excel', 'budget'), JSON_ARRAY('/uploads/placeholders/res-budget.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'budget-vs-actual.xlsx', 'path', '/uploads/placeholders/budget-vs-actual.xlsx')),
   '/uploads/placeholders/res-budget-preview.png', 1),
  ('Cash Flow Forecast Excel Template', 'cash-flow-forecast-excel-template',
   '<p>13-week rolling cash flow forecast with scenario switches.</p>', 1000000, 'NGN', 'excel',
   JSON_ARRAY('excel', 'cashflow'), JSON_ARRAY('/uploads/placeholders/res-cashflow.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'cash-flow-forecast.xlsx', 'path', '/uploads/placeholders/cash-flow-forecast.xlsx')),
   '/uploads/placeholders/res-cashflow-preview.png', 1),
  ('Power BI for Beginners (Ebook)', 'power-bi-for-beginners-ebook',
   '<p>Ebook: from raw data to your first interactive dashboard.</p>', 600000, 'NGN', 'ebook',
   JSON_ARRAY('ebook', 'power-bi', 'beginner'), JSON_ARRAY('/uploads/placeholders/res-pbi-book.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'power-bi-for-beginners.pdf', 'path', '/uploads/placeholders/power-bi-for-beginners.pdf')),
   '/uploads/placeholders/res-pbi-book-preview.png', 1),
  ('Excel Data Analysis Toolkit (Ebook)', 'excel-data-analysis-toolkit-ebook',
   '<p>Ebook: pivot tables, lookups and automation for analysts.</p>', 600000, 'NGN', 'ebook',
   JSON_ARRAY('ebook', 'excel', 'analysis'), JSON_ARRAY('/uploads/placeholders/res-excel-book.png'),
   JSON_ARRAY(JSON_OBJECT('name', 'excel-data-analysis-toolkit.pdf', 'path', '/uploads/placeholders/excel-data-analysis-toolkit.pdf')),
   '/uploads/placeholders/res-excel-book-preview.png', 1);

-- 3 trainings with schedules and trainers
INSERT INTO trainings (title, slug, description_html, syllabus_html, price_cents, currency, schedules, capacity, enrolled_count, trainers, attachments, published) VALUES
  ('Power BI Fundamentals — Live Online', 'power-bi-fundamentals-live-online',
   '<p>Four-week live course taking you from raw data to interactive dashboards.</p>',
   '<ul><li>Week 1: Data modeling & Power Query</li><li>Week 2: DAX essentials</li><li>Week 3: Dashboard design</li><li>Week 4: Publishing & sharing</li></ul>',
   7500000, 'NGN',
   JSON_ARRAY(JSON_OBJECT('start', '2025-10-06', 'end', '2025-10-31', 'time', 'Mon–Fri 18:00–20:00 WAT', 'mode', 'online')),
   30, 12,
   JSON_ARRAY(JSON_OBJECT('name', 'Adaeze Obi', 'bio', 'Senior BI Consultant, 8+ years with Power BI')),
   JSON_ARRAY(JSON_OBJECT('name', 'course-slides.pdf', 'path', '/uploads/placeholders/power-bi-slides.pdf')), 1),
  ('Advanced DAX & Analytics', 'advanced-dax-and-analytics',
   '<p>Deep-dive into DAX patterns, time intelligence and performance tuning.</p>',
   '<ul><li>DAX patterns & iterators</li><li>Time intelligence</li><li>Row vs filter context</li><li>Optimizing large models</li></ul>',
   12000000, 'NGN',
   JSON_ARRAY(JSON_OBJECT('start', '2025-11-03', 'end', '2025-11-28', 'time', 'Tue/Thu 18:00–21:00 WAT', 'mode', 'online')),
   20, 5,
   JSON_ARRAY(JSON_OBJECT('name', 'Adaeze Obi', 'bio', 'Senior BI Consultant'), JSON_OBJECT('name', 'Tunde Bakare', 'bio', 'Data Engineer')),
   '[]', 1),
  ('Corporate Analytics Bootcamp (On-site)', 'corporate-analytics-bootcamp-onsite',
   '<p>Two-day on-site bootcamp for teams: dashboards, storytelling with data, and governance.</p>',
   '<ul><li>Day 1: Foundations & visualization</li><li>Day 2: Team dashboards & governance</li></ul>',
   30000000, 'NGN',
   JSON_ARRAY(JSON_OBJECT('start', 'By arrangement', 'end', '', 'time', '2 days on-site', 'mode', 'onsite')),
   40, 0,
   JSON_ARRAY(JSON_OBJECT('name', 'Stratascend Training Team', 'bio', 'Certified analytics trainers')),
   '[]', 1);

INSERT INTO audit_logs (user_id, action, resource_type, resource_id, meta) VALUES
  (NULL, 'seed', 'system', NULL, JSON_OBJECT('note', 'Initial seed data loaded'));

-- Client testimonials (from the original About page). Manage them in Admin -> Testimonials.
INSERT INTO testimonials (name, role, quote, rating, sort_order, published) VALUES
  ('Cynthia M.', 'Operations Lead', 'Their dashboards gave us the confidence to make quick, informed decisions. Growth followed fast.', 4.5, 1, 1),
  ('Samuel K.', 'Finance Manager', 'The training was practical and patient. Our team now reports in Power BI with real confidence.', 4.5, 2, 1),
  ('Grace T.', 'SME Owner', 'Scattered data became one clear picture — we cut costs and improved efficiency within weeks.', 4.5, 3, 1),
  ('Fatima O.', 'Managing Director', 'Seamless delivery, exactly as promised — on time and with outstanding professionalism.', 4.5, 4, 1);
