export type ComponentReviewViewport = "desktop" | "responsive" | "mobile";

export function readComponentReviewViewport(value: string | null): ComponentReviewViewport {
  if (value === "mobile" || value === "responsive") return value;
  return "desktop";
}

export function isFramedComponentReview(viewport: ComponentReviewViewport) {
  return viewport !== "desktop";
}
