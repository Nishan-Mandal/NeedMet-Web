# NeedMet — Analytics & Telemetry Documentation

> End-to-end reference for every analytics system, event, data signal, and dashboard panel in the NeedMet web application. Prepared for knowledge transfer to the Android team.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Technology Stack](#2-technology-stack)
3. [Firebase / GA4 Setup](#3-firebase--ga4-setup)
4. [Algolia Search Analytics](#4-algolia-search-analytics)
5. [Visitor Identity System](#5-visitor-identity-system)
6. [Event Tracking Reference](#6-event-tracking-reference)
7. [Admin Analytics Dashboard](#7-admin-analytics-dashboard)
8. [Analytics Data Flow](#8-analytics-data-flow)
9. [File Map](#9-file-map)

---

## 1. System Overview

NeedMet uses a **dual-pipeline analytics architecture**:

| Pillar | Provider | Purpose |
|---|---|---|
| **Behavioural & Traffic** | Firebase Analytics (GA4) | Page views, outbound actions, listing engagement, traffic sources, device types |
| **Search Intelligence** | Algolia Insights API | Search click-through, result positions, zero-result queries |
| **Admin Dashboard** | Internal aggregation layer | Live or baseline telemetry surfaced to admins |

> [!NOTE]
> Both pipelines share a common **pseudonymous `userToken`** (the visitor UUID from `localStorage`), allowing cross-platform correlation of the same session's search and navigation behaviour.

---

## 2. Technology Stack

### Packages in Use

```json
{
  "firebase": "^12.10.0"
}
```

There is **no separate GA4 npm package** — Firebase's SDK (`firebase/analytics`) ships the GA4 integration natively.

| Module | Imported From | Role |
|---|---|---|
| `getAnalytics` | `firebase/analytics` | Initialises the GA4 measurement session |
| `isSupported` | `firebase/analytics` | Async check — guards against browsers that block analytics (Safari ITP, ad-blockers) |
| `logEvent` | `firebase/analytics` | Dispatches every custom event to GA4 |
| `initializeApp` | `firebase/app` | Firebase app bootstrap |

### Algolia

Algolia is consumed via **raw HTTP** (`fetch`) — no Algolia npm package is installed. Two APIs are called directly:

| API Endpoint | Purpose |
|---|---|
| `https://<APP_ID>-dsn.algolia.net/1/indexes/Listings/query` | Full search + autocomplete |
| `https://<APP_ID>-dsn.algolia.net/1/indexes/categories/query` | Category search |
| `https://insights.algolia.io/1/events` | Click-through / position telemetry |

---

## 3. Firebase / GA4 Setup

**Component:** `firebaseConfig.js`

```js
import { getAnalytics, isSupported } from "firebase/analytics";

let analytics = null;

// Guard: only initialise on browsers that support GA4,
// and only when a Measurement ID is configured.
if (typeof window !== "undefined" && firebaseConfig.measurementId) {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { analytics };
```

### Environment Variables Required

| Variable | Purpose |
|---|---|
| `VITE_API_KEY` | Firebase API key |
| `VITE_AUTH_DOMAIN` | Firebase Auth domain |
| `VITE_PROJECT_ID` | Firebase project ID |
| `VITE_STORAGE_BUCKET` | Cloud Storage bucket |
| `VITE_MESSAGING_SENDER_ID` | Cloud Messaging sender ID |
| `VITE_APP_ID` | Firebase App ID |
| `VITE_MEASUREMENT_ID` | GA4 Measurement ID (e.g. `G-XXXXXXXX`) |
| `VITE_ALGOLIA_APP_ID` | Algolia Application ID |
| `VITE_ALGOLIA_SEARCH_KEY` | Algolia Search-only API key |

> [!IMPORTANT]
> Analytics is **silently disabled** when `VITE_MEASUREMENT_ID` is missing or when `isSupported()` returns false (e.g., private browsing, some Safari configurations, ad-block extensions). This is intentional — it prevents console errors in restricted environments.

---

## 4. Algolia Search Analytics

**Component:** `AlgoliaService` (searchService.js)

### Indices Used

| Index | Used For | Hits Per Page |
|---|---|---|
| `Listings` | Main search + autocomplete suggestions | 100 (search), 4 (autocomplete) |
| `categories` | Category search | 10 |

### Key Query Parameters Sent to Algolia

| Parameter | Value | Meaning |
|---|---|---|
| `clickAnalytics` | `true` | Enables Algolia to generate a `queryID` for each search result — required for click-through tracking |
| `userToken` | `getVisitorId()` | Pseudonymous UUID from `localStorage`, ties Algolia sessions to Insights events |
| `attributesToRetrieve` | `title, name, businessName, category, city, address, objectID` | Minimal payload for autocomplete (cost-optimised) |
| `attributesToHighlight` | `title, name, category` | Fields Algolia highlights in typeahead UI |

### In-Memory Caching

Two in-memory `Map` caches prevent redundant network calls:

| Cache | Max Size | Covers |
|---|---|---|
| `suggestionCache` | 60 entries | Autocomplete (≥3 chars) |
| `searchCache` | 50 entries | Full listing search (index + query + hitsPerPage) |

> [!TIP]
> `AbortController` is used to cancel in-flight autocomplete requests when the user types quickly, reducing unnecessary network load on both the client and Algolia's servers.

### `queryID` Propagation

After every search, Algolia returns a `queryID`. It's attached directly to the hits array:

```js
hits.queryID = data.queryID || null;
```

Each search result card (`SearchListItemCard`) receives this `queryID` via the listing object (as `listing._queryID`) and passes it back when a click is tracked via `trackSearchClick()`.

---

## 5. Visitor Identity System

**Component:** `visitorIdentity.js` → `getVisitorId()`

A pseudonymous UUID is generated once per browser and persisted in `localStorage` under the key `nm_anon_uid`.

```
anon_<crypto.randomUUID()>   ← format (modern browsers)
anon_<timestamp>_<random>    ← fallback (older browsers)
```

**Where it's used:**

| System | Usage |
|---|---|
| Algolia `getSuggestions()` | Sent as `userToken` in autocomplete queries |
| Algolia `_search()` | Sent as `userToken` in full search queries |
| Algolia Insights API | Sent as `userToken` in click events |

> [!NOTE]
> This token is **not** linked to any authenticated user ID, Firebase UID, or personal data. It is purely a session-correlation handle for search analytics. If localStorage is unavailable (e.g. private browsing quota), the string `"anonymous_server_client"` is used as a fallback.

---

## 6. Event Tracking Reference

**Component:** `tracker.js`

All events are dispatched via the shared `trackEvent()` wrapper which calls Firebase's `logEvent(analytics, eventName, params)`.

> [!TIP]
> In development mode, every event and error is logged to the browser console under `[Analytics Event: <name>]` — no extra tooling needed.

---

### 6.1 `page_view` — SPA Page View

**Function:** `trackPageView(pagePath, pageTitle)`

Triggered manually on route changes to handle SPA navigation.

| Parameter | Value | GA4 Dimension |
|---|---|---|
| `page_path` | Current URL path | Page Path |
| `page_title` | `document.title` or passed title | Page Title |
| `page_location` | `window.location.href` | Page Location |

> [!NOTE]
> Since NeedMet is a React SPA (no server-side navigation), this event must be dispatched manually on route changes. Without it, GA4 would only record a single page view per session.

---

### 6.2 `view_item` — Listing Detail View

**Function:** `trackListingView(listing)`

**Triggered in:** `ListingDetails` page — fires via `useEffect` when a real (non-preview) listing mounts.

| Parameter | Source | GA4 Dimension |
|---|---|---|
| `item_id` | `listing.listingId` or `listing.id` | Item ID |
| `item_name` | `listing.name` | Item Name |
| `item_category` | `listing.category` | Item Category |
| `content_type` | `"listing"` (static) | Content Type |
| `listing_id` | `listing.listingId` | Custom |
| `listing_name` | `listing.name` | Custom |
| `listing_category` | `listing.category` | Custom |

> [!IMPORTANT]
> This event is **suppressed** for preview listings (`listingId === 'preview-listing'`), ensuring contributor-drafted listings don't pollute GA4 with ghost views.

---

### 6.3 `listing_lead_action` — Outbound High-Intent Action

**Function:** `trackOutboundAction({ listing, actionType, targetValue })`

Fires on every high-intent CTA click across multiple components.

**Where it fires:**

| Component | Action Type | Trigger |
|---|---|---|
| `ActionBar` | `"phone"` | User clicks the phone call button |
| `ActionBar` | `"directions"` | User clicks "Direction" to Google Maps |
| `ActionBar` | `"whatsapp"` | User clicks the help/support WhatsApp button |
| `BusinessInfoCard` | `"website"` / `"whatsapp"` / `"instagram"` / `"facebook"` / `"linkedin"` / `"youtube"` / `"twitter"` | User clicks any social media link |
| `SearchListItemCard` | `"phone"` | User clicks Call directly from search results |

| Parameter | Value | GA4 Dimension |
|---|---|---|
| `action_type` | `'phone'` \| `'whatsapp'` \| `'website'` \| `'directions'` \| `'instagram'` \| etc. | Custom |
| `target_value` | Phone number, coordinates, or URL | Custom |
| `listing_id` | Listing identifier | Custom |
| `listing_name` | Business name | Custom |
| `listing_category` | Business category | Custom |

---

### 6.4 `select_item` — Search Result Click

**Function:** `trackSearchClick({ queryID, objectID, position, listingName, category })`

Fires **simultaneously** to both GA4 and Algolia Insights on every search result click.

**Where it fires:**

| Component | Trigger |
|---|---|
| `SearchListItemCard` | User clicks the whole card |
| `SearchListItemCard` | User clicks the "View" link button |

**GA4 parameters (`select_item`):**

| Parameter | Value |
|---|---|
| `item_id` | `objectID` (Algolia objectID = `listingId`) |
| `item_name` | `listingName` |
| `item_category` | `category` |
| `search_query_id` | Algolia `queryID` (or `null` if unavailable) |
| `search_position` | Position in the results list (1-based) |

**Algolia Insights parameters (`Listing Clicked After Search`):**

| Parameter | Value |
|---|---|
| `eventType` | `"click"` |
| `eventName` | `"Listing Clicked After Search"` |
| `index` | `"Listings"` |
| `userToken` | Pseudonymous UUID from `visitorIdentity` |
| `queryID` | Algolia `queryID` from search result |
| `objectIDs` | `[objectID.toString()]` |
| `positions` | `[Number(position) \|\| 1]` |
| `timestamp` | `Date.now()` |

> [!NOTE]
> The Algolia Insights call is **silently skipped** if either `queryID` or `objectID` is missing — which happens when a listing card is rendered outside of a search context (e.g., directly visited via URL or from a "Similar Listings" section).

---

## 7. Admin Analytics Dashboard

**Main Page Component:** `AnalyticsDashboard`

The dashboard is composed of **6 sections**, each reading from a different slice of the unified `analytics` object:

```
analytics = {
  overview: { ... },   → Section 1: KPI Cards
  search:   { ... },   → Section 2: Search Performance
  traffic:  { ... },   → Section 3: Traffic Overview
  engagement: { ... }, → Section 4 & 5: Leaderboard + Listing Explorer
}
```

### Data Fetching

**Hook:** `useAnalyticsOverview`

```js
useQuery({
  queryKey: ["adminAnalytics", timeRange],
  queryFn: () => fetchAnalyticsData(timeRange),
  staleTime: 5 * 60 * 1000,  // 5 minutes cache
  gcTime:    30 * 60 * 1000, // 30 minutes garbage collection
});
```

**Time Range Options:** `"7d"` · `"30d"` (default) · `"90d"`

The service layer applies multipliers to baseline data: `0.3×` for 7d, `1.0×` for 30d, `2.6×` for 90d.

**Live vs. Baseline Feed:** When a backend API (`/admin/analytics?timeRange=...`) is reachable, live data is used (`isLiveFeed: true`). Otherwise, the system falls back to a seeded baseline dataset — the dashboard indicates which mode is active.

---

### 7.1 KPI Cards Section

**Component:** `AnalyticsKpiCardsSection`

Displays 5 headline metrics in a responsive card grid:

| Card | Metric Key | Description | Source |
|---|---|---|---|
| Total Listing Views | `overview.totalViews` | Organic page views across directory | GA4 `view_item` aggregation |
| Search Inquiries | `overview.totalSearches` | Algolia queries executed | Algolia Analytics |
| Search CTR | `overview.searchCtr` | Clicks per search inquiry | Algolia click / query ratio |
| Outbound Leads | `overview.totalLeads` | Phone + WhatsApp + Directions + Website clicks | GA4 `listing_lead_action` |
| Avg Engagement | `overview.avgEngagementTime` | Active time on directory (seconds → `Xm Ys`) | GA4 Engagement Time |

---

### 7.2 Search Performance Section

**Component:** `SearchPerformanceSection`

**Data source:** `analytics.search`

Three sub-panels:

#### Top Searched Keywords & CTR Table

| Column | Data Key |
|---|---|
| Search Keyword | `item.query` |
| Searches | `item.searches` |
| Clicks | `item.clicks` |
| CTR | `item.ctr` (displayed as percentage badge) |

#### Query Activity Timeline

A dual-series bar chart showing daily `searches` vs `result clicks` with derived CTR. Rendered via the internal `InteractiveBarPlot` component.

#### Zero-Result Searches (Unmet Demand)

**Algolia source:** `/2/searches/noResults` endpoint

Lists queries that returned **0 listings**. Surfaced as business intelligence for onboarding new vendors. Each entry shows:
- Query keyword
- Inferred category
- Number of missed searches in the period

---

### 7.3 Traffic Overview Section

**Component:** `TrafficOverviewSection`

**Data source:** `analytics.traffic` (GA4-derived)

Three donut charts:

#### Traffic Acquisition (Channel Grouping)

| Channel | GA4 Source |
|---|---|
| Direct Navigation | GA4: Default Channel Grouping → Direct |
| Organic Search (Google) | GA4: Default Channel Grouping → Organic Search |
| Social Media (FB / IG) | GA4: Default Channel Grouping → Social |
| Referral & Backlinks | GA4: Default Channel Grouping → Referral |

#### Device Distribution

| Device | GA4 Dimension |
|---|---|
| Mobile Smartphone | `deviceCategory: mobile` |
| Desktop PC | `deviceCategory: desktop` |
| Tablet Devices | `deviceCategory: tablet` |

#### Visitor Geography

| Dimension | GA4 Source |
|---|---|
| City | `city` dimension |
| State | `region` dimension |
| Session count + % | GA4 Sessions by City |

---

### 7.4 Listing Leaderboard Section

**Component:** `ListingLeaderboardSection`

**Data source:** `analytics.engagement`

#### Outbound Action Counters (4 cards)

| Action | Description |
|---|---|
| Direct Phone Calls | Total `listing_lead_action` events with `action_type=phone` |
| WhatsApp Inquiries | Total `listing_lead_action` events with `action_type=whatsapp` |
| Directions to Store | Total `listing_lead_action` events with `action_type=directions` |
| Official Website Visits | Total `listing_lead_action` events with `action_type=website` |

#### Top Performing Directory Listings

Ranked by combined views + lead generation. Table columns: Business Name · Category · Views · Calls · WhatsApp · Lead Conversion Rate.

#### Optimization Candidates

Listings with minimal traffic — identified via GA4 `view_item` event filtering. Suggested actions: add photos, update hours, verify ownership.

---

### 7.5 Listing-Wise Performance Explorer

**Component:** `ListingWiseAnalyticsSection`

A filterable, sortable table of **all listings** with their individual metrics:

| Column | Metric |
|---|---|
| Business Listing | Name + Address + Verified badge |
| Category | Category tag |
| Views | Page views (`view_item` count) |
| Calls | `listing_lead_action` where `action_type=phone` |
| WhatsApp | `listing_lead_action` where `action_type=whatsapp` |
| Directions | `listing_lead_action` where `action_type=directions` |
| Website | `listing_lead_action` where `action_type=website` |
| Total Leads | Sum of all 4 above |
| Conv. Rate | `totalLeads / views` — colour-coded: ≥12% emerald, ≥5% blue, <5% grey |

**Filter Controls:**
- 🔍 Search by business name, category, or address
- 🏷 Filter by category (extracted from listing data)
- ↕ Sort by: Highest Views · Lowest Views · Most Calls · Most WhatsApp · Most Leads · Highest Conversion

Clicking any row opens the **Listing Detail Analytics Modal**.

---

### 7.6 Listing Detail Analytics Modal

**Component:** `ListingDetailAnalyticsModal`

A per-listing drill-down modal showing:

| Panel | Content |
|---|---|
| 4 Metric Cards | Page Views · Phone Calls · WhatsApp · Directions |
| Lead Conversion Banner | Total leads / total views with conversion rate % |
| Daily Timeline Bar Chart | Day-by-day Views vs. Leads (Mon–Sun) |
| Outbound Distribution Donut | Phone / WhatsApp / Directions / Website / Shares breakdown |
| Acquisition Channels Donut | Direct / Organic / Social / Referral traffic share |

---

## 8. Analytics Data Flow

```mermaid
flowchart TD
    U([User]) -->|Types in search box| AS[AlgoliaService]
    AS -->|POST with clickAnalytics:true + userToken| ALG[(Algolia Index)]
    ALG -->|Hits + queryID| AS
    AS -->|_queryID injected on each hit| SRC[SearchListItemCard]

    SRC -->|Card / View click| TS[tracker.trackSearchClick]
    TS -->|select_item event| GA4[(Firebase GA4)]
    TS -->|click event + queryID + position| AI[(Algolia Insights API)]

    U -->|Opens listing detail| LD[ListingDetails page]
    LD -->|On mount| TV[tracker.trackListingView]
    TV -->|view_item event| GA4

    U -->|Phone / WhatsApp / Directions / Social| AB[ActionBar / BusinessInfoCard]
    AB -->|On CTA click| TOA[tracker.trackOutboundAction]
    TOA -->|listing_lead_action event| GA4

    GA4 -->|Aggregated metrics| ADM[analyticsService]
    AI -->|Search analytics| ADM
    ADM -->|fetchAnalyticsData| HOOK[useAnalyticsOverview hook]
    HOOK -->|analytics object| DASH[AnalyticsDashboard]
    DASH --> KPI[KPI Cards]
    DASH --> SRCH[Search Performance]
    DASH --> TRF[Traffic Overview]
    DASH --> LBD[Listing Leaderboard]
    DASH --> LWA[Listing-Wise Explorer]
```

---

## 9. File Map

| Component / File | Role |
|---|---|
| `firebaseConfig.js` | Firebase initialisation + GA4 `analytics` export |
| `tracker.js` | All tracking functions: `trackEvent`, `trackPageView`, `trackListingView`, `trackOutboundAction`, `trackSearchClick` |
| `searchService.js` | Algolia search, autocomplete, caching, `clickAnalytics` flag |
| `visitorIdentity.js` | `getVisitorId()` — pseudonymous UUID generation + persistence |
| `ListingDetails` | Fires `trackListingView` on listing mount |
| `ActionBar` | Fires `trackOutboundAction` for phone, directions, WhatsApp |
| `BusinessInfoCard` | Fires `trackOutboundAction` for social link clicks |
| `SearchListItemCard` | Fires `trackSearchClick` (dual GA4 + Algolia) + `trackOutboundAction` for call |
| `analyticsService.js` | Backend fetch with baseline fallback; listing-wise data aggregation |
| `useAnalyticsOverview` | React Query hook wrapping analytics fetch with 5-min stale cache |
| `analyticsFormatters.js` | `formatCompactNumber`, `formatNumber`, `formatPercent`, `formatDuration` |
| `AnalyticsDashboard` | Root analytics page — composes all 6 dashboard sections |
| `AnalyticsKpiCardsSection` | 5-card headline KPI bar |
| `SearchPerformanceSection` | Top queries table + daily trend chart + zero-result panel |
| `TrafficOverviewSection` | 3 donut charts: channels, devices, geography |
| `ListingLeaderboardSection` | Outbound action counters + top performers + optimization candidates |
| `ListingWiseAnalyticsSection` | Full filterable/sortable listing performance table |
| `ListingDetailAnalyticsModal` | Per-listing drill-down modal with charts |
