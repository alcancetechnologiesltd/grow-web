# Analytics (Google Analytics)

This project uses Google Analytics (GA4) for comprehensive usage statistics and user interaction tracking. Analytics are disabled by default until a user explicitly grants consent.

## Setup

1. Add your GA4 Measurement ID to your environment variables:

   - Local: add to `.env.local`
     ```bash
     NEXT_PUBLIC_GA_ID=G-9PRSNS77KD
     ```
   - Production: set `NEXT_PUBLIC_GA_ID` on your host (Vercel, Netlify, etc.)

2. The app includes a cookie consent banner and a privacy setting under **Member area → Settings → Privacy & Analytics**.

## Features

### Automatic Tracking

The analytics system automatically tracks:

1. **Page Views**: Every page navigation is tracked
2. **Scroll Depth**: Tracks when users scroll to 25%, 50%, 75%, 90%, and 100% of the page
3. **Click Events**: All button clicks, link clicks, and interactive elements
4. **Form Interactions**: Form starts and submissions
5. **Outbound Links**: Clicks to external websites

### Enhanced Event Tracking

You can use the event tracking utilities in your components for custom tracking:

```typescript
import {
  trackEvent,
  trackButtonClick,
  trackCourseInteraction,
  trackFormInteraction,
  trackSearch,
  trackVideoInteraction,
  trackError,
  trackDownload,
} from '@/app/analytics/eventTracking';

// Track a custom event
trackEvent('custom_event_name', { custom_param: 'value' });

// Track button clicks
trackButtonClick('signup-button', 'Sign Up Now');

// Track course interactions
trackCourseInteraction('enroll', 'course-123', 'Introduction to React');

// Track search
trackSearch('javascript tutorial', 25);

// Track video interactions
trackVideoInteraction('play', 'Course Intro Video', 0);

// Track errors
trackError('API request failed', 'network_error', false);

// Track downloads
trackDownload('course-syllabus.pdf', 'pdf');
```

### Components

- **Analytics.tsx**: Loads the Google Analytics script when consent is granted
- **RouteTracker.tsx**: Tracks page navigation changes
- **ScrollTracker.tsx**: Automatically tracks scroll depth milestones
- **InteractionTracker.tsx**: Automatically tracks clicks, forms, and user interactions
- **eventTracking.ts**: Utility functions for custom event tracking

## How it works

- The site will only load the Google tag when the user accepts analytics.
- If the user denies or clears consent, no analytics script will be loaded and no events will be tracked.
- Consent is stored in a cookie named `ga_consent` (`granted` / `denied` / `unset`).
- All tracking respects user consent and only fires when `ga_consent=granted`.

## Events Tracked

| Event Type | Event Name | Parameters |
|------------|-----------|------------|
| Page View | page_view | page_path, page_title |
| Scroll Depth | scroll_depth | scroll_depth (25, 50, 75, 90, 100) |
| Button Click | button_click | button_id, button_text |
| Link Click | link_click | link_url, link_text, is_external |
| Outbound Link | outbound_link | link_url, link_text |
| Form Interaction | form_interaction | form_id, form_action (start/submit) |
| Course Interaction | course_interaction | course_action, course_id, course_title |
| Search | search | search_term, results_count |
| Video Interaction | video_interaction | video_action, video_title, video_progress |
| Error | error | error_message, error_type, is_fatal |
| File Download | file_download | file_name, file_type |
| General Click | click | element_type, element_id, element_text |

## Verifying

- Open Developer Tools → Network and look for requests to `googletagmanager.com` after granting consent.
- In the console: `document.cookie` should include `ga_consent=granted` and `window.gtag` should be defined after the script loads.
- Check GA4 Realtime reports to see live events: https://analytics.google.com/analytics/web/
- In GA4, go to **Reports → Realtime** to see events as they happen
- Go to **Reports → Engagement → Events** to see all tracked events

## Testing Events

To test if events are being tracked:

1. Open browser DevTools → Console
2. Grant analytics consent when prompted
3. Run: `window.dataLayer` - should show an array of events
4. Scroll the page, click buttons, and interact with elements
5. Check `window.dataLayer` again to see new events being added
6. View real-time events in GA4 dashboard

## Privacy & Compliance

- All tracking requires explicit user consent
- No personal data is collected without consent
- Users can revoke consent at any time via Settings → Privacy & Analytics
- The system is designed to be compliant with GDPR and other privacy regulations
