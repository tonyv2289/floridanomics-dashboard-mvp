export const slug = (c: { name: string }) => c.name.toLowerCase().replaceAll(".", "").replaceAll(" ", "-");
export const countyUrl = (base: string, c?: { name: string }) => base + "counties/" + (c ? slug(c) + "/" : "");
