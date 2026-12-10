# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# DOOMSDAY MERCHANDISE SHOWCASE

- **Version:** 1.0
- **Project Type:** Dynamic Merchandise Showcase Website with CMS Admin Panel
- **Development Tool:** Claude Code
- **Target Deployment:** Vercel
- **Document Purpose:** Foundational Project Context and Product Requirements

# 1. PROJECT OVERVIEW

## 1.1 Project Introduction

We are building a cinematic, premium merchandise showcase website for a limited superhero-inspired T-shirt collection associated with the Avengers: Doomsday movie release.

The primary purpose of this website is to showcase our exclusive T-shirt designs, allow visitors to explore individual products, view product images and artwork, understand product specifications, and contact us through WhatsApp to place an order.

Initially, we have approximately 6 to 7 T-shirt designs. However, the collection may expand over time as we introduce additional designs.

Because the collection will grow, we do not want a static website where every new product requires modifying the source code.

Instead, we want a dynamic website with a CMS-style admin panel that allows us to independently manage products, images, descriptions, pricing and website content.

The website will have two primary experiences:

1. **Public Website:** A cinematic merchandise showcase accessible to everyone.
2. **Admin CMS:** A secure administration panel where the website owner can manage products and website content.

The public website and admin panel will share the same database and content infrastructure.

## 1.2 Primary Objective

Create a visually distinctive, cinematic merchandise website that combines:

- The dark, ominous atmosphere associated with Avengers: Doomsday.
- Premium streetwear brand aesthetics.
- Strong editorial typography.
- High-quality T-shirt product photography.
- Smooth animations and transitions.
- A simple and intuitive product discovery experience.
- A lightweight CMS for managing the entire merchandise catalogue.

The website should feel like an exclusive merchandise launch rather than a conventional e-commerce template.

## 1.3 Business Objective

The website is intended to help us:

- Showcase our T-shirt designs professionally.
- Share product links with friends and potential customers.
- Reach a wider audience.
- Present product designs and pricing clearly.
- Receive ordering enquiries through WhatsApp.
- Introduce additional products without developer involvement.
- Manage the website independently through the admin panel.

## 1.4 Important Product Philosophy

This is NOT a conventional e-commerce application.

We are intentionally keeping the customer experience simple.

We do not need:

- Shopping cart.
- Checkout.
- Online payment gateway.
- Customer authentication.
- Customer registration.
- Customer profiles.
- Order management.
- Payment tracking.
- Customer account dashboards.

The only ordering mechanism in the initial version is WhatsApp enquiry.

The website should concentrate on visual presentation, product discovery and easy communication.

# 2. TARGET USERS

The application has two distinct user groups.

## 2.1 Public Visitors / Customers

These are people visiting the website to explore the merchandise collection.

Their expectations:

- Immediately understand what the website showcases.
- Experience the cinematic visual identity.
- Browse all available T-shirt designs.
- View product images from multiple angles.
- Inspect artwork details.
- Understand sizes and pricing.
- Select a preferred size.
- Contact the seller through WhatsApp.

The experience should be straightforward, visually engaging and mobile-friendly.

## 2.2 Website Administrator / Owner

The administrator is the person responsible for managing the merchandise website.

The administrator needs to:

- Log in securely.
- View an overview of the merchandise collection.
- Add new T-shirt designs.
- Edit existing products.
- Upload and replace product images.
- Add product descriptions.
- Configure prices.
- Manage available sizes and colours.
- Publish or unpublish products.
- Delete products.
- Edit homepage content.
- Update WhatsApp contact information.
- Manage basic website settings.

The admin experience should feel like a lightweight, professional CMS rather than a complicated enterprise dashboard.

# 3. BRAND AND VISUAL IDENTITY

## 3.1 Overall Design Direction

The chosen visual direction is:

**Hybrid: Cinematic Doomsday + Premium Streetwear**

We want to combine two design approaches.

### Cinematic Doomsday

- Dark and atmospheric backgrounds.
- Ominous cinematic lighting.
- Deep shadows.
- Dramatic visual compositions.
- Dark green atmospheric effects.
- Subtle glow treatments.
- Large, impactful headlines.
- Strong visual storytelling.

### Premium Streetwear

- Editorial layouts.
- High-quality product photography.
- Minimal and sophisticated navigation.
- Clean product presentation.
- Bold typography.
- Strong spacing and visual hierarchy.
- Premium fashion merchandise presentation.

The final result should feel like a cinematic merchandise campaign created by a premium streetwear label.

Avoid making it look like:

- A generic Shopify template.
- A basic clothing store.
- A gaming website.
- A conventional red-and-black superhero fan page.
- A generic AI-generated landing page.

## 3.2 Colour Palette

The previously selected crimson red direction has been replaced.

The new primary visual direction is dark green, inspired by the ominous atmosphere associated with Doomsday.

Suggested starting colour palette:

| Colour | Hex | Usage |
|---|---|---|
| Near Black | #090B09 | Main background |
| Deep Charcoal | #111511 | Secondary surfaces |
| Forest Green | #18251A | Atmospheric surfaces |
| Muted Emerald | #668C32 | Secondary accents |
| Acid Green | #A3D044 | Primary accent and CTA |
| Off-white | #E9EDE2 | Main typography |
| Muted Grey | #92998D | Secondary typography |

These are initial design tokens. Refine them during implementation while maintaining the overall visual direction.

### Colour Usage Guidelines

- Black should dominate the website.
- Dark forest green should establish the cinematic atmosphere.
- Muted emerald should be used for supporting visual accents.
- Bright green should be used selectively for important interactions.
- Off-white should provide strong readability.
- Avoid excessive green backgrounds.
- Avoid unnecessary gradients.
- Avoid using bright green everywhere.

The website should remain dark, sophisticated and cinematic.

## 3.3 Typography

Typography direction:

**Bold condensed headings + Clean sans-serif body typography.**

Display headings:

- Bold.
- Condensed.
- Uppercase where appropriate.
- Strong visual impact.
- Editorial composition.

Body typography:

- Modern sans-serif.
- Clean and readable.
- Comfortable line heights.
- Consistent hierarchy.

Suggested fonts to evaluate:

- Bebas Neue or Anton for display typography.
- Inter or Manrope for body typography.

Use a consistent typography system throughout the public website and admin panel.

## 3.4 Visual Assets

The website will use:

- Cinematic hero backgrounds.
- Atmospheric background imagery.
- T-shirt mockup photography.
- Front-view product images.
- Back-view product images.
- Artwork-only previews.
- Additional product detail images.

Do not generate generic superhero artwork and use it as actual merchandise photography.

Product imagery must be replaceable through the admin panel.

Use temporary placeholders only during development.

# 4. TECHNICAL ARCHITECTURE

## 4.1 Technology Stack

The selected technology stack:

| Technology | Responsibility |
|---|---|
| Next.js | Application framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive design |
| Motion | Animations and transitions |
| Lucide React | Iconography |
| Supabase | Backend infrastructure |
| PostgreSQL | Database |
| Supabase Auth | Administrator authentication |
| Supabase Storage | Product image storage |
| GitHub | Version control |
| Vercel | Hosting and deployment |
| Claude Code | AI-assisted development |

Use the current stable, mutually compatible versions of the dependencies at project initialization.

## 4.2 Application Architecture

Build a single Next.js application containing both the public website and admin CMS.

The application should have clearly separated modules.

### Public Application

Responsible for:

- Homepage.
- Collection.
- Product detail pages.
- Public content.
- Product data fetching.
- WhatsApp enquiry links.

### Admin Application

Responsible for:

- Admin authentication.
- Dashboard.
- Product management.
- Image uploads.
- Homepage content management.
- Website configuration.

### Backend Infrastructure

Supabase will provide:

- PostgreSQL database.
- Authentication.
- Image storage.
- Row Level Security.
- Secure data access.

## 4.3 Architecture Principles

The application must be:

- Modular.
- Maintainable.
- Scalable.
- Component-based.
- Responsive.
- Data-driven.
- Secure.
- Easy to extend.

Do not create unnecessary abstractions or complicated infrastructure.

Avoid building a custom backend when Supabase already provides the required capabilities.

Do not introduce additional technologies unless there is a clear requirement.

# 5. WEBSITE INFORMATION ARCHITECTURE

The application will have two main sections.

## 5.1 Public Website Routes

| Route | Page | Description |
|---|---|---|
| / | Homepage | Main merchandise landing page |
| /collection | Collection | Complete product catalogue |
| /products/[slug] | Product Details | Individual T-shirt details |

## 5.2 Admin Routes

| Route | Page | Description |
|---|---|---|
| /admin | Admin Login | Secure login page |
| /admin/dashboard | Dashboard | CMS overview |
| /admin/products | Product Management | Product listing |
| /admin/products/new | Add Product | Create a new product |
| /admin/products/[id]/edit | Edit Product | Modify existing products |
| /admin/content | Homepage Content | Manage public homepage content |
| /admin/settings | Website Settings | Manage global configuration |

Admin routes must be protected.

Unauthenticated visitors attempting to access protected routes must be redirected to the admin login page.

The /admin route should display the login screen when there is no authenticated admin session. Authenticated administrators should be redirected to the dashboard.

# 6. PUBLIC WEBSITE REQUIREMENTS

## 6.1 Homepage

Route: /

Purpose:

Introduce the merchandise collection and encourage visitors to explore the available T-shirt designs.

### Section 1: Navigation

Create a minimal, premium navigation bar.

Elements:

- Merchandise collection wordmark.
- Home.
- Collection.
- About.
- Optional highlighted collection CTA.

Requirements:

- Sticky or appropriately positioned navigation.
- Transparent or dark treatment depending on hero composition.
- Smooth scrolling for section links.
- Responsive mobile navigation.
- Clean typography.
- Subtle hover interactions.

Do not create unnecessary navigation items.

The collection identity should be temporary and specific to this merchandise drop, not presented as an established permanent clothing company.

### Section 2: Hero

This is the most important visual section of the homepage.

Requirements:

- Large cinematic hero composition.
- Dark atmospheric background.
- Doomsday-inspired visual storytelling.
- Dark green visual atmosphere.
- Large bold headline.
- Supporting description.
- Primary CTA: Explore Collection.
- Optional secondary CTA.

The hero should immediately establish the personality of the website.

Visual guidance:

- Large-scale typography.
- Dramatic lighting.
- Deep shadows.
- Subtle cinematic effects.
- Strong contrast.
- Premium editorial layout.

Do not simply place a background image with centered text.

Explore interesting text positioning, image composition, layered visuals and asymmetrical layouts.

The exact hero composition should be explored creatively while respecting the established visual identity.

### Section 3: Featured Collection

Display selected merchandise designs.

Requirements:

- Section heading.
- Short supporting description.
- Product cards.
- Product mockup images.
- Product name.
- Price.
- View Product interaction.

The featured products should be manageable through the CMS.

### Section 4: Complete Collection Preview

Display all published products.

Initial catalogue size: approximately 6 to 7 T-shirt designs.

Requirements:

- Responsive product grid.
- Product images.
- Product names.
- Price of ₹699 by default.
- Product detail navigation.
- Consistent card layout.

Products should be retrieved dynamically from Supabase.

Do not hardcode product cards into the homepage.

Only published products should appear.

### Section 5: About the Collection

Introduce the creative inspiration behind the merchandise.

Requirements:

- Editable heading.
- Editable description.
- Optional supporting imagery.
- Cinematic editorial composition.

All content should be manageable through the admin CMS.

### Section 6: How to Order

Explain the simple ordering process.

Suggested structure:

1. Explore the collection.
2. Choose your preferred T-shirt design and size.
3. Contact us through WhatsApp.
4. Confirm the order directly.

The section should clearly communicate that ordering happens through WhatsApp.

### Section 7: Footer

Include:

- Collection identity.
- Short description.
- Navigation links.
- Instagram link.
- WhatsApp contact.
- Copyright information.

Footer content should be manageable through website settings.

## 6.2 Collection Page

Route: `/collection`

Purpose:

Allow visitors to explore all available T-shirt designs in one place.

Requirements:

- Collection heading.
- Short introduction.
- Product count.
- Responsive product grid.
- Product cards.
- Product images.
- Product names.
- Pricing.
- Product detail links.

Initial collection contains approximately 6 to 7 designs.

The page should automatically expand when new products are added through the CMS.

Do not hardcode the number of products.

### Product Card Requirements

Each product card should include:

- Primary product image.
- Product name.
- Product price.
- Optional editorial label when configured.
- View Product interaction.

Interactions:

- Subtle image hover effects.
- Smooth transitions.
- Clear clickable area.
- Responsive behaviour.

Avoid excessive badges, unnecessary metadata or complicated filters.

For the initial collection, a clean product grid is sufficient.

Do not display stock status or availability labels.

## 6.3 Product Detail Page

Route: `/products/[slug]`

Purpose:

Present a complete visual overview of an individual T-shirt design.

This page is important because customers need to inspect the actual merchandise before contacting us.

### Product Image Gallery

Support the following image types:

1. Front T-shirt mockup.
2. Back T-shirt mockup.
3. Artwork-only preview.
4. Additional gallery images.

Requirements:

- Large primary image.
- Thumbnail navigation.
- Image switching.
- Smooth transitions.
- Responsive gallery.
- Appropriate image scaling.
- High-quality image presentation.

Product images must come from Supabase Storage.

### Product Information

Display:

- Product name.
- Product ID.
- Product description.
- Product price.
- Available sizes.
- Colour.

Initial product configuration:

| Attribute | Value |
|---|---|
| Colour | Black |
| Sizes | S, M, L, XL, XXL |
| Default Price | ₹699 |
| Currency | INR |
| Fabric Information | Not displayed |
| Availability Status | Not displayed |

Important:

- All products initially use the same ₹699 selling price.
- However, the price must remain editable through the CMS.
- Product-specific pricing must be supported by the data model.
- Size selection should be interactive.
- A size must be selected before opening the WhatsApp ordering link.

### Ordering CTA

Primary CTA:

**ORDER VIA WHATSAPP**

The WhatsApp link should include:

- Product name.
- Product ID or URL.
- Selected size.
- Colour.
- Product price.

The message should be automatically generated.

The customer should be able to review and send the message through WhatsApp.

### Related Products

Display a small selection of other published designs.

Requirements:

- Related product images.
- Product names.
- Pricing.
- Navigation to other product details.

Do not show the current product as a related product.

# 7. WHATSAPP INTEGRATION

The website does not require a cart or checkout system.

WhatsApp will be the only ordering communication channel in Phase 01.

## 7.1 Behaviour

When a visitor selects a size and clicks the WhatsApp CTA:

- Open WhatsApp.
- Use the configured WhatsApp number.
- Generate a product-specific message.
- Include the selected size.
- Include product information and price.

Example:

```text
"Hi! I'm interested in ordering this T-shirt.

Product: [Product Name]
Product ID: [Product ID]
Size: [Selected Size]
Colour: Black
Price: ₹699

Product Link: [Product URL]

Please share the ordering details."
```

The user will manually send the message.

## 7.2 Configuration

The WhatsApp number must be centrally configurable through the admin panel.

Do not hardcode the number inside individual product components.

Use the current configured number and properly encode the WhatsApp message.

# 8. ADMIN CMS REQUIREMENTS

The admin panel is a core part of this project.

Its purpose is to eliminate the need to edit source code whenever we add products or update website content.

The administrator should be able to manage the website independently.

## 8.1 Admin Authentication

Route: /admin

Use Supabase Authentication.

Requirements:

- Email or username-based login experience.
- Password field.
- Login button.
- Password visibility toggle.
- Loading state.
- Invalid credentials feedback.
- Secure session management.
- Logout functionality.

For the initial deployment, create one administrator account.

Do not implement public registration.

Do not hardcode credentials in frontend source code.

Provision the initial admin account securely through Supabase Auth using a server-side setup procedure or secure environment configuration.

After initial setup, the password must be changeable through the authentication system.

## 8.2 Admin Layout

Create a dedicated admin interface.

Visual direction:

- Professional dark-mode SaaS dashboard.
- Clean layout.
- Consistent spacing.
- Clear navigation hierarchy.
- Minimal icons.
- Readable tables.
- Functional forms.
- Restrained use of the merchandise green accent.

The admin interface should be visually consistent with the project but should prioritize usability over cinematic effects.

### Sidebar Navigation

Include:

1. Overview.
2. Products.
3. Homepage Content.
4. Website Settings.
5. Logout.

Collections can initially be represented as a single default merchandise collection.

Do not create unnecessary modules.

## 8.3 Admin Dashboard

Route: `/admin/dashboard`

Purpose:

Provide an overview of the merchandise website.

### Dashboard Statistics

Display:

- Total Products.
- Published Products.
- Draft Products.
- Default Product Price.

Statistics must come from the database.

Do not use hardcoded values.

### Recent Products

Display recently added or updated products.

Include:

- Product thumbnail.
- Product name.
- Price.
- Publication status.
- Last updated date.
- Quick edit action.

### Quick Actions

Include:

- Add New Product.
- View Collection.
- Edit Homepage Content.
- Website Settings.

Keep the dashboard lightweight.

Do not build analytics charts, sales reports or order management.

## 8.4 Product Management

Route: `/admin/products`

Purpose:

Manage the complete merchandise catalogue.

### Product Listing

Display products in a structured table or card layout.

Columns:

- Product image.
- Product name.
- Product ID.
- Price.
- Publication status.
- Last updated.
- Actions.

Available actions:

- Add.
- Edit.
- Delete.
- Preview.
- Publish.
- Unpublish.

Provide a confirmation before permanent deletion.

### Add Product

Route: `/admin/products/new`

Build a structured CMS form.

Fields:

**Basic Information**

- Product Name.
- Product ID.
- Slug.
- Short Description.
- Full Description.

**Pricing**

- Product Price.
- Currency.

**Product Options**

- Available Sizes.
- Available Colours.

**Images**

- Front Mockup.
- Back Mockup.
- Artwork Preview.
- Additional Gallery Images.

**Publishing**

- Featured Product toggle.
- Published/Draft toggle.

### Image Upload Requirements

The admin must be able to:

- Upload images from their device.
- Preview selected images.
- Remove images.
- Replace existing images.
- Upload multiple gallery images.
- Reorder gallery images if practical.

Use Supabase Storage.

Store the resulting image paths or URLs in the database.

Implement reasonable file type and file size validation.

### Product Editing

Route: `/admin/products/[id]/edit`

Allow all product fields to be modified.

The administrator should be able to replace images without recreating the product.

### Product Deletion

Allow the administrator to delete products.

Requirements:

- Confirmation dialog.
- Remove product from the public catalogue.
- Handle associated image storage appropriately.
- Prevent accidental deletion.

### Publishing Logic

Draft products must never appear on the public website.

Published products must automatically become available on:

- Homepage product sections.
- Collection page.
- Product detail routes.
- Related product sections.

Unpublishing a product should remove it from public discovery.

No frontend code modification or manual deployment should be necessary when products are added, edited or published.

# 9. HOMEPAGE CONTENT MANAGEMENT

Route: `/admin/content`

Purpose:

Allow the administrator to edit important public-facing homepage content.

This is a structured content editor, NOT a drag-and-drop page builder.

### Editable Fields

**Hero Section**

- Headline.
- Supporting description.
- Background image.
- Primary CTA text.
- CTA destination.

**Featured Collection**

- Section heading.
- Supporting description.
- Featured products selection.

**About Section**

- Heading.
- Description.
- Supporting image.

**Ordering Section**

- Heading.
- Description.
- Ordering steps.

**Footer**

- Collection identity.
- Footer description.
- Instagram URL.
- Contact details.
- Copyright text.

Content should be saved to Supabase and fetched dynamically by the public website.

Provide save confirmation and appropriate validation.

Do not allow homepage content editing to break the overall layout.

# 10. WEBSITE SETTINGS

Route: `/admin/settings`

Purpose:

Manage global website configuration.

Initial settings:

- WhatsApp number.
- Instagram URL.
- Website title.
- Website description.
- Default currency.
- Default product price.
- Default available sizes.
- Default colour.
- Footer copyright text.

The default product price should initially be ₹699.

Individual products should still be able to override the default price.

Changes should reflect on the public website without code modifications.

# 11. DATABASE DESIGN

Use Supabase PostgreSQL.

The initial database should support the following tables.

## 11.1 Products

Suggested fields:

- id: UUID primary key.
- product_code: Unique product identifier.
- name: Text.
- slug: Unique text.
- short_description: Text.
- description: Text.
- price: Numeric.
- currency: Text.
- sizes: Array of text.
- colours: Array of text.
- front_image: Text.
- back_image: Text.
- artwork_image: Text.
- gallery_images: JSONB or relational image records.
- is_featured: Boolean.
- is_published: Boolean.
- created_at: Timestamp.
- updated_at: Timestamp.

## 11.2 Collections

Suggested fields:

- id: UUID.
- name: Text.
- slug: Text.
- description: Text.
- is_active: Boolean.
- created_at: Timestamp.
- updated_at: Timestamp.

Initially, one default merchandise collection is sufficient.

Products should be associated with the collection where appropriate.

## 11.3 Site Settings

Suggested fields:

- id: UUID.
- key: Unique text.
- value: JSONB.
- updated_at: Timestamp.

Use this table for global settings and homepage configuration where appropriate.

## 11.4 Admin Profiles

Suggested fields:

- id: UUID referencing the Supabase Auth user.
- display_name: Text.
- role: Text.
- created_at: Timestamp.

Initially, only one administrator is required.

## 11.5 Storage

Create an appropriate Supabase Storage bucket for product images.

Organize uploaded assets using a predictable folder structure.

Example:

```text
product-images/
└── product-001/
    ├── front.webp
    ├── back.webp
    ├── artwork.webp
    └── gallery/
```

Ensure uploaded image URLs and paths remain consistent.

# 12. SECURITY REQUIREMENTS

Security is important even though the project is small.

Implement:

- Supabase Auth for administrator login.
- Server-side authorization for admin operations.
- Supabase Row Level Security.
- Public read access only to published products and intended public content.
- Admin-only create, update and delete permissions.
- Secure image upload permissions.
- Environment variables for credentials.
- No service role key in client-side code.
- Protected admin routes.
- Proper session validation.
- Input validation.
- Safe error handling.

Never rely exclusively on hiding admin pages or buttons to protect data.

Public visitors must not be able to modify products or website content.

# 13. RESPONSIVE DESIGN REQUIREMENTS

The website must be designed for desktop, tablet and mobile.

Priority breakpoints:

- Desktop: 1440px and above.
- Laptop: 1024px to 1439px.
- Tablet: 768px to 1023px.
- Mobile: 390px to 767px.
- Small mobile: 360px and above.

### Public Website

Mobile requirements:

- Compact navigation.
- Appropriate hero composition.
- Readable headlines.
- Optimized product grid.
- Touch-friendly product gallery.
- Easy size selection.
- Prominent WhatsApp CTA.
- No horizontal overflow.

### Admin CMS

Mobile requirements:

- Responsive navigation.
- Adaptable product forms.
- Usable image uploads.
- Readable product listing.
- Functional dashboard.

Desktop remains the primary admin experience, but mobile administration should remain usable.

# 14. ANIMATION AND INTERACTION REQUIREMENTS

Use Motion for meaningful animations.

Potential interactions:

- Cinematic hero entrance.
- Scroll-triggered section reveals.
- Smooth image transitions.
- Product card hover effects.
- Button interaction feedback.
- Navigation transitions.
- Image gallery transitions.
- Subtle background movement.
- Page transitions where appropriate.

Animation principles:

- Premium and controlled.
- Smooth and intentional.
- Avoid excessive motion.
- Avoid unnecessary particle effects.
- Avoid animations that interfere with usability.
- Support reduced-motion preferences.

Do not sacrifice performance for decorative effects.

# 15. SEO AND PERFORMANCE

Implement the following:

- Page-specific metadata.
- Appropriate page titles.
- Meta descriptions.
- Open Graph metadata.
- Semantic HTML.
- Descriptive image alt text.
- Clean URLs.
- Optimized images.
- Responsive image loading.
- Lazy loading where appropriate.
- Appropriate caching and revalidation.
- Loading states.
- Empty states.
- Error states.

Product pages should have dynamic metadata based on their product information.

Use Next.js image optimization appropriately.

Ensure public pages can be indexed by search engines.

Do not expose admin pages to search indexing.

# 16. PROJECT FOLDER STRUCTURE

Use a maintainable and modular architecture.

Suggested starting structure:

```text
doomsday-merchandise/
│
├── public/
│   ├── images/
│   ├── fonts/
│   └── icons/
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── collection/
│   │   │   └── page.tsx
│   │   ├── products/
│   │   │   └── [slug]/
│   │   │       └── page.tsx
│   │   │
│   │   └── admin/
│   │       ├── page.tsx
│   │       ├── dashboard/
│   │       ├── products/
│   │       ├── content/
│   │       └── settings/
│   │
│   ├── components/
│   │   ├── public/
│   │   │   ├── navigation/
│   │   │   ├── homepage/
│   │   │   ├── products/
│   │   │   └── footer/
│   │   │
│   │   ├── admin/
│   │   │   ├── layout/
│   │   │   ├── dashboard/
│   │   │   ├── products/
│   │   │   └── forms/
│   │   │
│   │   └── ui/
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   ├── whatsapp/
│   │   ├── validations/
│   │   └── utils/
│   │
│   ├── hooks/
│   ├── types/
│   ├── config/
│   └── styles/
│
├── supabase/
│   └── migrations/
│
├── .env.example
├── README.md
├── package.json
└── tsconfig.json
```

This is a suggested structure, not a rigid requirement.

Claude Code should refine it where appropriate without creating unnecessary folders or abstractions.

# 17. DEVELOPMENT PHASES

Development must happen in controlled, sequential phases.

Do not attempt to build the entire application in one step.

Each phase should have a clear objective, implementation scope, validation requirements and handoff report.

## PHASE 01: Project Foundation and Homepage

Objectives:

- Initialize Next.js.
- Configure TypeScript.
- Configure Tailwind CSS.
- Set up the visual design system.
- Configure fonts.
- Create reusable UI components.
- Establish the dark green cinematic visual identity.
- Create the public layout.
- Implement homepage sections.
- Make the homepage responsive.

Use temporary product data following the final intended product structure.

Prepare the database schema and architecture early enough to avoid integration rework.

Deliverable: 

A complete, visually polished homepage.

## PHASE 02: Collection and Product Detail Pages

Objectives:

- Implement collection page.
- Implement product detail route.
- Create reusable product cards.
- Implement product gallery.
- Implement size selection.
- Implement pricing display.
- Implement related products.
- Prepare product data integration.

Deliverable: 

A complete customer-facing merchandise browsing experience.

## PHASE 03: Admin Authentication and Foundation

Objectives:

- Configure Supabase project integration.
- Configure authentication.
- Create the initial administrator account.
- Implement /admin login.
- Implement protected routes.
- Create admin application layout.
- Implement logout.

Deliverable: 

Secure admin access and dashboard foundation.

## PHASE 04: CMS Dashboard and Management

Objectives:

- Dashboard overview.
- Product listing.
- Add product.
- Edit product.
- Delete product.
- Upload product images.
- Manage product gallery.
- Publish/unpublish functionality.
- Homepage content management.
- Website settings.

Deliverable: 

A functional CMS that allows the administrator to manage the merchandise website.

## PHASE 05: Database and Frontend Integration

Objectives:

- Connect public pages to Supabase.
- Replace temporary mock data.
- Fetch published products.
- Fetch product detail information.
- Fetch homepage content.
- Integrate product images.
- Integrate site settings.
- Ensure CMS changes reflect on public pages.

Deliverable: 

A fully dynamic merchandise website.

## PHASE 06: WhatsApp Integration

Objectives:

- Configure WhatsApp number.
- Create product-specific enquiry messages.
- Include selected size.
- Include product details.
- Include product URL.
- Validate WhatsApp links on mobile and desktop.

Deliverable: 

Functional WhatsApp enquiry experience.

## PHASE 07: Testing and Deployment

Objectives:

- Test public routes.
- Test admin authentication.
- Test product CRUD.
- Test image uploads.
- Test publish/unpublish behaviour.
- Test homepage content editing.
- Test WhatsApp integration.
- Test responsive layouts.
- Check console errors.
- Run lint.
- Run type checking.
- Run production build.
- Configure production environment variables.
- Push project to GitHub.
- Deploy to Vercel.
- Verify production functionality.

Deliverable: 

A working, deployed merchandise website.

# 18. PROJECT SCOPE AND EXCLUSIONS

The following features are explicitly outside the initial project scope.

- Shopping cart.
- Online checkout.
- Payment gateway.
- Customer registration.
- Customer login.
- Customer profile.
- Order management.
- Payment management.
- Delivery tracking.
- Inventory management.
- Sales analytics.
- Advanced reporting.
- Multiple administrator roles.
- Drag-and-drop website builder.
- Complex marketing automation.

Do not proactively introduce these features.

The architecture should remain extensible so that future functionality can be added when required.

# 19. FUTURE EXPANSION CONSIDERATIONS

The project may expand beyond its initial 6 to 7 products.

The architecture should support:

- Unlimited additional T-shirt designs within practical storage limits.
- New product collections.
- Different prices for different products.
- Additional product images.
- New product categories.
- More size options.
- Additional merchandise types.
- More homepage content sections.
- Additional admin capabilities.

However, do not build future features now.

Only ensure the initial architecture does not unnecessarily prevent them.

# 20. DEVELOPMENT EXPECTATIONS FOR CLAUDE CODE

You are the primary development agent responsible for implementing this project.

Follow these instructions throughout development.

## 20.1 Understand Before Implementing

This PRD is the foundational project context.

Read and understand the entire document before starting implementation.

Do not immediately generate the entire application.

We will provide separate phase-specific implementation instructions.

## 20.2 Follow the Defined Scope

Respect the requirements and exclusions in this document.

Do not independently introduce:

- Unrequested pages.
- Unnecessary features.
- Unnecessary technologies.
- Complex architecture.
- Additional backend systems.

If an implementation decision is necessary, choose the simplest reliable approach consistent with this PRD.

## 20.3 Design Quality Expectations

Visual quality is a major project requirement.

Do not generate generic AI-looking websites.

Avoid:

- Generic centred hero layouts.
- Repetitive card designs.
- Excessive gradients.
- Unnecessary glassmorphism.
- Random decorative icons.
- Inconsistent spacing.
- Excessive rounded corners.
- Unnecessary dashboard widgets.
- Basic template-like product pages.

Explore creative layouts and strong visual compositions.

The public website must feel cinematic, distinctive and premium.

The admin dashboard must feel professional, structured and functional.

## 20.4 Code Quality

- Use reusable components.
- Use TypeScript properly.
- Keep components reasonably focused.
- Separate business logic from presentation.
- Maintain consistent naming conventions.
- Avoid duplicated code.
- Validate forms.
- Handle errors.
- Implement loading states.
- Keep dependencies minimal.
- Follow Next.js conventions.
- Maintain accessibility.
- Avoid unnecessary client-side rendering.

## 20.5 Development Validation

At the end of each phase:

- Run TypeScript checks.
- Run ESLint.
- Run production build when appropriate.
- Check browser console errors.
- Test implemented functionality.
- Verify responsive layouts.
- Fix issues before declaring the phase complete.

Never claim a feature is complete without testing it.

## 20.6 Phase Handoff Report

At the end of every phase, provide a concise report containing:

1. What was implemented.
2. Files and components created.
3. Files modified.
4. Technical decisions made.
5. Tests performed.
6. Test results.
7. Known issues.
8. Remaining work.
9. Instructions for proceeding to the next phase.

Do not move into the next phase automatically.

Wait for the next phase-specific instruction.

## 20.7 Preserve Existing Work

When implementing subsequent phases:

- Inspect the existing application first.
- Understand the current folder structure.
- Reuse established components.
- Preserve existing design tokens.
- Avoid rebuilding completed functionality.
- Avoid replacing working implementations unnecessarily.
- Maintain consistency across the entire application.

# 21. FINAL PROJECT DEFINITION

We are building a dynamic, cinematic merchandise showcase website with a lightweight CMS administration system.

The public experience should combine the ominous atmosphere of Avengers: Doomsday with premium streetwear editorial design.

The administrator should be able to manage products, images, descriptions, prices and homepage content independently without editing application code.

The public website should dynamically reflect changes made through the CMS.

WhatsApp will be the sole ordering communication channel.

The project will use Next.js, TypeScript, Tailwind CSS, Motion, Supabase, GitHub and Vercel.

The development will follow seven controlled phases, with the initial objective of completing a functional MVP by tomorrow morning.

**The most important priorities are:**

1. Excellent visual design.
2. Complete public browsing experience.
3. Functional admin CMS.
4. Dynamic product management.
5. Reliable image uploads.
6. Working WhatsApp enquiries.
7. Responsive behaviour.
8. Stable Vercel deployment.

The final application should be polished, maintainable, easy to operate and ready to showcase the merchandise collection.

# INITIAL INSTRUCTION

For now, your task is to understand this entire PRD and establish the project context.

Do not start implementing the entire application.

Do not generate all pages at once.

Do not make unnecessary changes or assumptions.

Acknowledge your understanding of:

- The project objective.
- The target users.
- The public website.
- The admin CMS.
- The visual identity.
- The technical architecture.
- The database structure.
- The development phases.
- The scope and exclusions.

Then provide a brief implementation readiness assessment identifying any important technical dependencies or blockers, particularly those relating to Supabase, authentication, storage and Vercel deployment.

Wait for my separate **Phase 01 implementation prompt** before writing application code.
