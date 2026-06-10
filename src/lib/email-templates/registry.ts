import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NewRestaurantNotificationTemplate, type NewRestaurantNotificationData } from "./new-restaurant-notification";
import { RestaurantConfirmationTemplate, type RestaurantConfirmationData } from "./restaurant-confirmation";

export type EmailTemplateName = "new-restaurant-notification" | "restaurant-confirmation";

export type EmailTemplateData =
  | { template: "new-restaurant-notification"; data: NewRestaurantNotificationData }
  | { template: "restaurant-confirmation"; data: RestaurantConfirmationData };

const templateMap = {
  "new-restaurant-notification": NewRestaurantNotificationTemplate,
  "restaurant-confirmation": RestaurantConfirmationTemplate,
} as const;

export function renderEmailTemplate(templateName: EmailTemplateName, data: Record<string, unknown>) {
  const Component = templateMap[templateName];
  if (!Component) {
    throw new Error(`Unknown email template: ${templateName}`);
  }

  const html = renderToStaticMarkup(React.createElement(Component as never, data));
  return {
    html,
    text: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
  };
}
