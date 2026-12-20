import { createRoot } from "react-dom/client";
import { App } from "./App";
import { register } from "../game/shared/scene";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/fredoka/latin-500.css";
import "./style.css";
const root = createRoot(document.getElementById("root")!);
async function start() {
  if (import.meta.env.DEV && location.pathname === "/audio-review") {
    const { AudioReview } = await import("../review/AudioReview");
    root.render(<AudioReview />);
    return;
  }
  const response = await fetch("/assets/asset-manifest.json");
  if (!response.ok) throw Error("Manifest unavailable");
  const { assets, library = [] } = await response.json();
  register([...assets, ...library]);
  if (import.meta.env.DEV && location.pathname === "/report-review") {
    const { ReportReview } = await import("../review/ReportReview");
    root.render(<ReportReview />);
    return;
  }
  await Promise.all(
    assets.map(async ({ path }: { path: string }) => {
      const image = new Image();
      image.src = path;
      await image.decode();
    }),
  );
  if (
    import.meta.env.DEV &&
    location.pathname.replace(/\/$/, "") === "/visual-review"
  ) {
    const { VisualReview } = await import("../review/VisualReview");
    root.render(<VisualReview assets={assets} />);
    return;
  }
  root.render(<App assets={assets} />);
}
start().catch(() =>
  root.render(
    <p role="alert">
      Aset Dino Camp gagal dimuat.{" "}
      <button onClick={() => location.reload()}>Coba lagi</button>
    </p>,
  ),
);
