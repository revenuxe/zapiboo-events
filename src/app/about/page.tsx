import About from "@/views/about";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema } from "@/lib/seo";

export const metadata = pageMetadata(
  "/about",
  "About Zapiboo | Celebrate Special Moments in Bangalore",
  "Explore birthday decorations, parties, romantic experiences and celebration enquiries in Bangalore with Zapiboo.",
);

export default function Page() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <About />
    </>
  );
}
