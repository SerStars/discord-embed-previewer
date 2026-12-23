// https://docs.discord.com/developers/link-previews/component-embeds

export const ComponentType = {
  ACTION_ROW: 1,
  BUTTON: 2,
  SECTION: 9,
  TEXT_DISPLAY: 10,
  THUMBNAIL: 11,
  MEDIA_GALLERY: 12,
  SEPARATOR: 14,
  CONTAINER: 17,
};

const ALLOWED_TYPES = new Set(Object.values(ComponentType));
const ALLOWED_MIME_TYPES = [
  "application/json",
  "application/vnd.discord.component-embed+json",
];
const ALLOWED_BUTTON_KEYS = new Set([
  "id",
  "type",
  "url",
  "style",
  "label",
  "emoji",
  "disabled",
]);
const LINK_BUTTON_STYLE = 5;

const MAX_PAYLOAD_BYTES = 3000;
const MAX_COMPONENTS = 40;
const MAX_GALLERY_ITEMS = 10;
const MAX_MEDIA_URL_LENGTH = 2048;

const TYPE_NAMES = {
  1: "Action Row",
  2: "Button",
  9: "Section",
  10: "Text Display",
  11: "Thumbnail",
  12: "Media Gallery",
  14: "Separator",
  17: "Container",
};

function mimeType(element) {
  return (element.getAttribute("type") ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
}

function isAllowedLinkedHost(pageHost, targetHost) {
  return (
    pageHost === targetHost ||
    targetHost.endsWith("." + pageHost) ||
    pageHost.endsWith("." + targetHost)
  );
}

/**
 * finds a component embed declaration in a parsed page
 * returns null when the page declares none
 */
export function findDeclaration(dom) {
  const script = dom.querySelector('script[id="discord:component-embed"]');
  if (script) {
    return { kind: "inline", element: script, text: script.textContent };
  }

  const link = Array.from(dom.querySelectorAll("link[rel]")).find((l) =>
    l
      .getAttribute("rel")
      .toLowerCase()
      .split(/\s+/)
      .includes("discord:component-embed"),
  );
  if (link) {
    return { kind: "linked", element: link, href: link.getAttribute("href") };
  }

  return null;
}

/**
 * resolves a declaration to its raw JSON text, fetching linked payloads
 * returns { text, url?, errors }
 */
export async function loadDeclaration(declaration, pageUrl) {
  const errors = [];
  const { element } = declaration;

  if (!ALLOWED_MIME_TYPES.includes(mimeType(element))) {
    errors.push(
      `The ${declaration.kind === "inline" ? "<script>" : "<link>"} element's type must be ${ALLOWED_MIME_TYPES.join(" or ")}.`,
    );
  }

  if (declaration.kind === "inline") {
    return { text: declaration.text, errors };
  }

  const { href } = declaration;
  let target;
  try {
    target = new URL(href);
  } catch {
    errors.push(`The <link> href must be an absolute URL (got "${href}").`);
    return { text: null, errors };
  }

  const pageHost = new URL(pageUrl).hostname;
  if (!isAllowedLinkedHost(pageHost, target.hostname)) {
    errors.push(
      `The linked JSON must be on ${pageHost}, a subdomain of it, or its parent domain (got ${target.hostname}).`,
    );
  }

  try {
    const res = await fetch(target.href, {
      credentials: "omit",
      cache: "no-store",
    });
    if (!res.ok) {
      errors.push(`Fetching ${target.href} failed with HTTP ${res.status}.`);
      return { text: null, url: target.href, errors };
    }
    return { text: await res.text(), url: target.href, errors };
  } catch (e) {
    errors.push(`Couldn't fetch ${target.href}: ${e.message}`);
    return { text: null, url: target.href, errors };
  }
}

/**
 * parses and validates a payload against Discord's documented rules
 * returns { component, errors }; component is null if it can't be rendered
 */
export function parsePayload(text) {
  const errors = [];

  const bytes = new TextEncoder().encode(text).length;
  if (bytes > MAX_PAYLOAD_BYTES) {
    errors.push(
      `The payload is ${bytes} bytes; the limit is ${MAX_PAYLOAD_BYTES}.`,
    );
  }

  let payload;
  try {
    payload = JSON.parse(text);
  } catch (e) {
    errors.push(`The payload isn't valid JSON: ${e.message}`);
    return { component: null, errors };
  }

  if (
    payload === null ||
    typeof payload !== "object" ||
    Array.isArray(payload)
  ) {
    errors.push('The payload must be a JSON object with a "component" key.');
    return { component: null, errors };
  }

  const extraKeys = Object.keys(payload).filter((k) => k !== "component");
  if (extraKeys.length) {
    errors.push(
      `Unexpected top-level keys: ${extraKeys.join(", ")}. Only "component" is allowed.`,
    );
  }

  const root = payload.component;
  if (
    !root ||
    typeof root !== "object" ||
    root.type !== ComponentType.CONTAINER
  ) {
    errors.push('"component" must be a Container (type 17).');
    return { component: null, errors };
  }

  const state = { count: 0, galleryItems: 0 };
  validateComponent(root, "component", true, state, errors);

  if (state.count > MAX_COMPONENTS) {
    errors.push(
      `The embed has ${state.count} components; the limit is ${MAX_COMPONENTS}, including the Container.`,
    );
  }
  if (state.galleryItems > MAX_GALLERY_ITEMS) {
    errors.push(
      `The embed has ${state.galleryItems} media gallery items; the limit is ${MAX_GALLERY_ITEMS} across the whole embed.`,
    );
  }

  return { component: root, errors };
}

function validateMedia(media, path, errors) {
  if (!media || typeof media.url !== "string") {
    errors.push(`${path}.url is required.`);
    return;
  }
  if (!/^https?:\/\//i.test(media.url)) {
    errors.push(`${path}.url must be an http or https URL.`);
  }
  if (media.url.length > MAX_MEDIA_URL_LENGTH) {
    errors.push(
      `${path}.url is longer than ${MAX_MEDIA_URL_LENGTH} characters.`,
    );
  }
}

function validateChildren(
  component,
  path,
  state,
  errors,
  { min, max, allowed },
) {
  const children = component.components;
  if (!Array.isArray(children) || children.length < min) {
    errors.push(
      `${path}.components needs at least ${min} component${min === 1 ? "" : "s"}.`,
    );
    return;
  }
  if (max && children.length > max) {
    errors.push(`${path}.components can hold at most ${max} components.`);
  }
  children.forEach((child, i) => {
    const childPath = `${path}.components[${i}]`;
    // nested containers get their own, clearer error below
    if (
      allowed &&
      child &&
      child.type !== ComponentType.CONTAINER &&
      !allowed.includes(child.type)
    ) {
      errors.push(
        `${childPath} can't be a ${TYPE_NAMES[child.type] ?? `type ${child.type}`} here.`,
      );
    }
    validateComponent(child, childPath, false, state, errors);
  });
}

function validateComponent(component, path, isRoot, state, errors) {
  if (!component || typeof component !== "object") {
    errors.push(`${path} must be a component object.`);
    return;
  }

  state.count++;
  const { type } = component;

  if (!ALLOWED_TYPES.has(type)) {
    errors.push(
      `${path} has type ${type}, which component embeds don't support.`,
    );
    return;
  }

  switch (type) {
    case ComponentType.CONTAINER:
      if (!isRoot) {
        errors.push(`${path}: a Container can't contain another Container.`);
        return;
      }
      if (
        component.accent_color != null &&
        !(
          Number.isInteger(component.accent_color) &&
          component.accent_color >= 0 &&
          component.accent_color <= 0xffffff
        )
      ) {
        errors.push(
          `${path}.accent_color must be an integer from 0 to 16777215.`,
        );
      }
      validateChildren(component, path, state, errors, {
        min: 1,
        allowed: [
          ComponentType.ACTION_ROW,
          ComponentType.SECTION,
          ComponentType.TEXT_DISPLAY,
          ComponentType.MEDIA_GALLERY,
          ComponentType.SEPARATOR,
        ],
      });
      break;

    case ComponentType.ACTION_ROW:
      validateChildren(component, path, state, errors, {
        min: 1,
        max: 5,
        allowed: [ComponentType.BUTTON],
      });
      break;

    case ComponentType.SECTION: {
      validateChildren(component, path, state, errors, {
        min: 1,
        max: 3,
        allowed: [ComponentType.TEXT_DISPLAY],
      });
      const { accessory } = component;
      if (!accessory) {
        errors.push(
          `${path}.accessory is required (a Thumbnail or a link Button).`,
        );
      } else if (
        ![ComponentType.THUMBNAIL, ComponentType.BUTTON].includes(
          accessory.type,
        )
      ) {
        errors.push(`${path}.accessory must be a Thumbnail or a link Button.`);
      } else {
        validateComponent(accessory, `${path}.accessory`, false, state, errors);
      }
      break;
    }

    case ComponentType.TEXT_DISPLAY:
      if (typeof component.content !== "string" || !component.content.length) {
        errors.push(`${path}.content is required.`);
      }
      break;

    case ComponentType.THUMBNAIL:
      validateMedia(component.media, `${path}.media`, errors);
      break;

    case ComponentType.MEDIA_GALLERY:
      if (!Array.isArray(component.items) || component.items.length < 1) {
        errors.push(`${path}.items needs at least 1 item.`);
        break;
      }
      state.galleryItems += component.items.length;
      component.items.forEach((item, i) =>
        validateMedia(item?.media, `${path}.items[${i}].media`, errors),
      );
      break;

    case ComponentType.SEPARATOR:
      if (component.spacing != null && ![1, 2].includes(component.spacing)) {
        errors.push(`${path}.spacing must be 1 (small) or 2 (large).`);
      }
      break;

    case ComponentType.BUTTON: {
      if (component.style !== LINK_BUTTON_STYLE) {
        errors.push(
          `${path}.style must be ${LINK_BUTTON_STYLE} (link); other button styles aren't allowed.`,
        );
      }
      const extra = Object.keys(component).filter(
        (k) => !ALLOWED_BUTTON_KEYS.has(k),
      );
      if (extra.length) {
        errors.push(
          `${path} has keys that invalidate the whole payload: ${extra.join(", ")}.`,
        );
      }
      if (!component.label && !component.emoji) {
        errors.push(`${path} needs a label, an emoji, or both.`);
      }
      if (
        typeof component.url !== "string" ||
        !/^https?:\/\//i.test(component.url)
      ) {
        errors.push(`${path}.url must be an http or https URL.`);
      }
      break;
    }
  }
}
