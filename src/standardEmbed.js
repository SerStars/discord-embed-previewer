// the standard link preview Discord builds from Open Graph and other metadata
import { decode } from "he";

const maxTitleLength = 70;
const ellipsis = "...";

/**
 * returns the data for a standard embed, or null when the page has none of the
 * tags Discord reads
 */
export function buildStandardEmbed(metaData, titleTagContent, url) {
  function findAndExtract(value, keyToExtract) {
    const extractedValue = (metaData.find(
      (data) =>
        (data["property"] ?? data["name"] ?? "").toLowerCase() === value,
    ) ?? {})[keyToExtract];

    if (extractedValue) return decode(extractedValue);

    return undefined;
  }

  const embedData = {
    borderColor: findAndExtract("theme-color", "content"),
    siteName: findAndExtract("og:site_name", "content"),
    title:
      findAndExtract("og:title", "content") ??
      findAndExtract("twitter:title", "content"),
    description:
      findAndExtract("description", "content") ??
      findAndExtract("og:description", "content") ??
      findAndExtract("twitter:description", "content"),
    imageUrl: findAndExtract("og:image", "content"),
    imageWidthProperty: findAndExtract("og:image:width", "content"),
    imageHeightProperty: findAndExtract("og:image:height", "content"),
    twitterCard: findAndExtract("twitter:card", "content"),
  };

  if (Object.values(embedData).every((v) => v === undefined)) return null;

  let { title, imageUrl } = embedData;

  if (!title) title = titleTagContent;

  if (title?.length > maxTitleLength)
    title = title.substring(0, maxTitleLength - ellipsis.length) + ellipsis;

  if (
    imageUrl &&
    !imageUrl.startsWith("http") &&
    !imageUrl.startsWith("file")
  ) {
    imageUrl = new URL(imageUrl, url).href;
  }

  const aspectRatio =
    embedData.imageWidthProperty / embedData.imageHeightProperty;

  return {
    ...embedData,
    title,
    imageUrl,
    imageHeight: 80 / aspectRatio,
    imageIsLarge: embedData.twitterCard === "summary_large_image",
  };
}
