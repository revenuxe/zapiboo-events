import { celebrationPages } from "./celebration-pages";
import { celebrationOptions } from "./celebration-options";
import { getAreaBySlug } from "./seo";

export function enquiryContext(pathname: string, params: URLSearchParams) {
  const segments = pathname.split("/").filter(Boolean);
  const serviceId = params.get("service") || (segments[0] === "bangalore" ? segments[1] : "") || "";
  const service = celebrationPages.find((item) => item.id === serviceId);
  const option =
    segments[0] === "bangalore" && segments[2]
      ? celebrationOptions.find(
          (item) => item.slug === segments[2] && item.category.id === serviceId,
        )
      : undefined;
  const area = getAreaBySlug(
    params.get("area") || (segments[0] === "areas" ? segments[1] : "") || "",
  );
  return {
    serviceId: service?.id ?? "",
    areaName: area?.name ?? "",
    subject: params.get("subject")?.slice(0, 200) || (option ? `${option.name} enquiry` : ""),
    optionName: option?.name ?? "",
  };
}
