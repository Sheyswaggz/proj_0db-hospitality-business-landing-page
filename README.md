# Hospitality Business Landing Page

A simple, professional landing page for a hospitality business designed to showcase services, provide essential business information, and enable potential customers to make contact. The page is static, mobile-responsive, and focused on converting visitors into customers through clear messaging and easy contact options.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Project Structure](#project-structure)
- [Local Development Setup](#local-development-setup)
- [Development Workflow](#development-workflow)
- [Deployment](#deployment)
- [Browser Compatibility](#browser-compatibility)
- [Code Quality](#code-quality)
- [Contributing](#contributing)

## Project Overview

This landing page is built with vanilla HTML5, CSS3, and JavaScript to ensure fast loading times and maximum compatibility. The design follows modern web standards and accessibility best practices (WCAG 2.1 AA).

## Features

- Responsive design that works on all devices
- Semantic HTML5 structure
- Accessible navigation with ARIA landmarks
- Contact form with validation
- Optimized images and assets
- SEO-friendly markup
- Cross-browser compatible

## Project Structure

```
.
├── index.html              # Main HTML entry point
├── styles/
│   └── main.css           # Main stylesheet
├── scripts/
│   └── main.js            # Main JavaScript file
├── .gitignore             # Git ignore rules
├── .htmlhintrc            # HTML linting configuration
├── package.json           # Project dependencies and scripts
└── README.md              # This file
```

## Local Development Setup

### Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation Steps

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd proj_0db-hospitality-business-landing-page
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Development Workflow

### Available Scripts

- `npm start` - Start a local development server
- `npm run validate` - Validate HTML structure
- `npm run lint:html` - Lint HTML files for best practices

### Making Changes

1. Edit HTML in `index.html`
2. Edit styles in `styles/main.css`
3. Edit scripts in `scripts/main.js`
4. Refresh your browser to see changes
5. Run validation and linting before committing

### Code Quality Checks

Before committing changes, ensure:
- HTML validates without errors: `npm run validate`
- HTML follows best practices: `npm run lint:html`
- All images have alt attributes
- Forms have proper labels
- ARIA landmarks are properly used

## Deployment

This is a static site that can be deployed to any static hosting service:

### Deployment Options

1. **Netlify**
   - Connect your repository
   - Build command: (leave empty for static site)
   - Publish directory: `.` (root)

2. **Vercel**
   - Import your repository
   - Framework preset: Other
   - Build command: (leave empty)
   - Output directory: `.` (root)

3. **GitHub Pages**
   - Enable GitHub Pages in repository settings
   - Select branch (usually `main`)
   - Select folder (root `/`)

4. **Traditional Web Hosting**
   - Upload all files to your web server
   - Ensure `index.html` is in the root directory
   - Configure server to serve `index.html` as default

## Browser Compatibility

This landing page is compatible with:

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Android)

### Graceful Degradation

- CSS Grid with Flexbox fallbacks
- Modern JavaScript with polyfills for older browsers
- Progressive enhancement approach

## Code Quality

### HTML Standards

- HTML5 semantic elements (`<header>`, `<main>`, `<footer>`, `<nav>`, `<section>`, `<article>`)
- Valid HTML5 (validates with W3C validator)
- Accessibility-first approach with ARIA landmarks
- Proper heading hierarchy (h1-h6)

### CSS Standards

- Mobile-first responsive design
- CSS custom properties for theming
- BEM naming convention for classes
- Organized by component

### JavaScript Standards

- ES6+ modern JavaScript
- Event delegation for performance
- Accessible interactions
- No jQuery dependency

## Contributing

### Guidelines for New Developers

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Make your changes following the code standards
4. Test across different browsers
5. Run validation and linting
6. Commit your changes (`git commit -m 'Add some feature'`)
7. Push to the branch (`git push origin feature/your-feature`)
8. Open a Pull Request

### Code Review Checklist

- [ ] HTML is semantic and accessible
- [ ] CSS follows mobile-first approach
- [ ] JavaScript is clean and well-commented
- [ ] All validation passes
- [ ] Tested on multiple browsers
- [ ] Images are optimized
- [ ] No console errors

## License

This project is licensed under the MIT License.

## Support

For questions or issues, please open an issue in the repository.
