import Image from "next/image";
import glass from "../public/glass.png";
import play from "../public/play.png";
import mobile from "../public/mobile.png";

const covers = {
  "/glass.png": glass,
  "/play.png": play,
  "/mobile.png": mobile,
};

// Only the bundled concepts are public assets. Uploaded work must keep
// the original /karya route's publication check and private cache policy.
export default function Cover({
  src,
  alt = "",
  priority = false,
  wide = false,
}: {
  src: string;
  alt?: string;
  priority?: boolean;
  wide?: boolean;
}) {
  const local = covers[src as keyof typeof covers];
  const loading = priority ? "eager" : "lazy";
  if (!local)
    return <img src={src} alt={alt} decoding="async" loading={loading} />;
  return (
    <Image
      src={local}
      alt={alt}
      loading={loading}
      sizes={
        wide
          ? "(max-width: 950px) 88vw, (max-width: 1580px) 87vw, 1380px"
          : "(max-width: 950px) 88vw, (max-width: 1580px) 57vw, 900px"
      }
    />
  );
}
