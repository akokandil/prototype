# Swift Seller Suite

Build a modern, production-ready **React e-commerce web application for a single-owner dropshipping business**.

The application should have two main areas:

1. **Customer-facing storefront**

2. **Secure admin dashboard for managing the entire website**

## 1. Customer-Facing Storefront

Create a clean, modern, responsive, mobile-first storefront where the owner can showcase and sell their products.

### Home Page

The homepage should include:

* Modern hero section with a strong headline, short description, and call-to-action button.

* Featured products section.

* Best-rated / popular products section.

* Promotional banner or offer section.

* Short "Why Choose Us?" section.

* Customer reviews/testimonials section.

* Clear navigation to products and contact pages.

* Professional footer containing navigation links, contact information, social media links, and copyright information.

### Products Page

Create a product catalog displaying all available products.

Each product card should display:

* Product image

* Product name

* Short description

* Price

* Rating

* Number of reviews

* Product availability/status

* "View Details" button

Add:

* Search functionality

* Category filtering

* Price filtering

* Rating filtering

* Sorting by price, rating, and popularity

* Pagination or infinite scrolling

### Product Details Page

When a customer opens a product, display:

* Product image gallery

* Product name

* Full product description

* Price

* Rating

* Number of reviews

* Product specifications

* Available variants such as size/color when applicable

* Stock/availability status

* Quantity selector

* Add to Cart button

* Buy Now button

* Customer reviews

* Related/recommended products

The page should be visually polished and optimized for conversion.

### Shopping Cart

Implement a fully functional shopping cart where users can:

* Add products

* Remove products

* Increase/decrease quantities

* See subtotal

* See shipping cost

* See total price

* Continue shopping

* Proceed to checkout

Persist the cart using appropriate client-side storage so that refreshing the page does not automatically remove cart items.

### Checkout

Create a simple and user-friendly checkout page containing:

* Customer name

* Email

* Phone number

* Shipping address

* City

* Country

* Order summary

* Product quantities

* Subtotal

* Shipping cost

* Final total

* Payment method selection

For the initial version, structure the payment system so that a real payment provider can easily be integrated later.

### Contact / Feedback Page

Create a dedicated "Contact Us" page where customers can submit feedback or contact the store owner.

The form should contain:

* Name

* Email

* Subject

* Message

* Submit button

Validate all fields and display clear success/error messages.

Every submitted message should be stored and made available inside the admin dashboard.

---

# 2. Admin Dashboard

Create a secure, professional admin dashboard that allows the store owner to manage the entire website without modifying the source code.

The admin panel should include:

### Dashboard Overview

Display useful statistics such as:

* Total products

* Total orders

* Total revenue

* Total customers

* Pending orders

* Completed orders

* Unread contact messages

* Best-selling products

Use clean cards and charts where appropriate.

### Product Management

The administrator should be able to:

* Create products

* Edit products

* Delete products

* Publish/unpublish products

* Upload product images

* Set prices

* Set categories

* Set ratings/reviews

* Manage stock

* Add product descriptions

* Add product specifications

* Add product variants

* Mark products as featured

* Mark products as best sellers

Include search, filtering, and sorting.

### Order Management

The administrator should be able to:

* View all orders

* View order details

* View customer information

* View ordered products

* Update order status

* Filter orders

* Search orders

Order statuses should include:

* Pending

* Confirmed

* Processing

* Shipped

* Delivered

* Cancelled

### Customer Management

Allow the administrator to:

* View customers

* View customer details

* View their orders

* Search and filter customers

* Disable/enable customer accounts when applicable

### Reviews Management

Allow the administrator to:

* View customer reviews

* Approve/reject reviews

* Delete inappropriate reviews

* View product ratings

### Contact Messages

Create an inbox-like interface where the owner can:

* View submitted messages

* View message details

* Mark messages as read/unread

* Delete messages

* Filter/search messages

### Store Settings

Allow the administrator to manage:

* Store name

* Logo

* Store description

* Contact email

* Phone number

* Address

* Social media links

* Shipping settings

* Currency

* Website title and basic SEO metadata

---

# 3. Authentication & Authorization

Implement secure authentication for administrators.

Requirements:

* Admin login page

* Protected admin routes

* Authentication state management

* Logout functionality

* Role-based authorization

* Prevent unauthenticated users from accessing the admin dashboard

Do not expose admin functionality through publicly accessible routes.

---

# 4. Technical Requirements

Use:

* React

* TypeScript

* Modern component-based architecture

* React Router

* A professional UI component system

* Responsive CSS/Tailwind CSS

* Proper form validation

* Reusable components

* Clean state management

* API/service layer separated from UI components

Structure the application so that the frontend can communicate with a REST API backend.

Do not hardcode products, orders, customers, or contact messages directly inside UI components.

Create clear data models/interfaces for:

* Product

* Category

* ProductVariant

* Review

* Customer

* Order

* OrderItem

* ContactMessage

* AdminUser

* StoreSettings

Use mock/demo API data initially if a backend is not available, but organize the code so the mock API can later be replaced with a real backend without rewriting the UI.

---

# 5. UI/UX Requirements

The design should feel like a real professional e-commerce business rather than a generic dashboard template.

Requirements:

* Fully responsive on desktop, tablet, and mobile

* Modern minimalist design

* Consistent typography

* Consistent spacing

* High-quality product cards

* Clear call-to-action buttons

* Loading states

* Empty states

* Error states

* Success notifications/toasts

* Confirmation dialogs for destructive actions

* Accessible forms and buttons

* Smooth but subtle animations

* Proper hover/focus states

* Mobile-friendly navigation

Use realistic sample products and content so the application looks complete when first launched.

---

# 6. Project Architecture

Organize the project using a scalable folder structure, for example:

src/

components/

pages/

layouts/

features/

hooks/

services/

api/

types/

utils/

store/

assets/

Separate:

* UI components

* Business logic

* API communication

* State management

* Types/interfaces

* Authentication

* Admin functionality

Avoid putting large amounts of logic inside individual page components.

---

# 7. Important Implementation Rules

The application must be functional, not just a visual mockup.

All buttons and interactions should perform meaningful actions.

Implement:

* Working navigation

* Working product search/filtering

* Working cart

* Working forms

* Working admin CRUD interfaces

* Working authentication flow

* Working order management UI

* Working contact-message management

* Persistent application state where appropriate

Use reusable components instead of duplicating code.

Make the application easy to extend later with:

* Real backend API

* PostgreSQL/database

* Payment gateway

* Cloud image storage

* Email notifications

* Shipping provider integration

* Analytics

* Multiple administrators

Generate the complete application with clean, maintainable, production-oriented code and a polished user experience.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://storefront-boss-00.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f9fe0930-9c86-485e-ae35-c90d6679b5bc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
