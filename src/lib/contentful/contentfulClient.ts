import { createClient, Entry } from "contentful";
import { mockPages } from "./mockData";
import { mapEntryToPage } from "./mapEntryToPage";
import { ValidatedPage } from "../schema/pageSchema";

// Contentful Environment variables
const spaceId = process.env.CONTENTFUL_SPACE_ID || "";
const deliveryToken = process.env.CONTENTFUL_DELIVERY_TOKEN || "";
const previewToken = process.env.CONTENTFUL_PREVIEW_TOKEN || "";
const environment = process.env.CONTENTFUL_ENVIRONMENT || "master";

// Check if Contentful credentials are ready
const isContentfulConfigured = spaceId !== "" && (deliveryToken !== "" || previewToken !== "");

// Delivery Client (for published page entries)
const deliveryClient = isContentfulConfigured && deliveryToken
  ? createClient({
      space: spaceId,
      accessToken: deliveryToken,
      environment: environment,
    })
  : null;

// Preview Client (for draft page entries)
const previewClient = isContentfulConfigured && previewToken
  ? createClient({
      space: spaceId,
      accessToken: previewToken,
      environment: environment,
      host: "preview.contentful.com",
    })
  : null;

/**
 * Fetches page definition by slug.
 * Supports toggling between draft (preview API) and published (delivery API) content states.
 */
export async function getPageBySlug(slug: string, isDraft: boolean): Promise<ValidatedPage | null> {
  if (!isContentfulConfigured) {
    console.log(`[Contentful Adapter] Credentials missing. Running in mock fallback mode for slug: ${slug} (draft: ${isDraft})`);
    const mockPage = mockPages[slug];
    if (!mockPage) return null;
    
    // Return a clone to prevent mutation issues, casting as ValidatedPage
    return JSON.parse(JSON.stringify(mockPage)) as ValidatedPage;
  }

  try {
    const client = isDraft ? (previewClient || deliveryClient) : deliveryClient;
    if (!client) {
      throw new Error("No active Contentful client available");
    }

    const response = await client.getEntries({
      content_type: "page",
      "fields.slug": slug,
      limit: 1,
      include: 3, // resolve nested sections
    });

    if (response.items.length === 0) {
      return null;
    }

    const mapResult = mapEntryToPage(response.items[0]);
    if (mapResult.success) {
      return mapResult.data;
    } else {
      console.warn(`[Contentful Adapter] Contentful entry failed Zod validation:`, mapResult.error);
      return null;
    }
  } catch (error) {
    console.error(`[Contentful Adapter] Failed to fetch page contentful slug [${slug}]:`, error);
    // Fallback to mock data on real connection failure so the app stays functional
    return (mockPages[slug] as ValidatedPage) || null;
  }
}
