const service = "https://anish-portfolio-chat.anishresearch-tech.workers.dev";

export function requestPortfolio(path, options = {}) {
  const iitb =
    location.origin === "https://homepages.iitb.ac.in" &&
    /^\/~25m1087\/(?:index\.html|terminal\.html)?$/.test(location.pathname);
  if (!iitb && !["anishresearch.tech", "www.anishresearch.tech"].includes(location.hostname)) {
    throw new Error("Local preview");
  }
  return fetch(service + path, {
    method: "POST",
    credentials: "omit",
    // Only send the public page path, never the query string or fragment.
    referrer: iitb ? location.origin + location.pathname : "",
    referrerPolicy: iitb ? "no-referrer-when-downgrade" : "no-referrer",
    ...options,
  });
}
