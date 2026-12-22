// The link picture of the home page and of every page without its own (lib/link-picture.tsx). Drawn at the daily build.
import { homePicture, PICTURE } from "@/lib/link-picture";

export const alt = "The next big trading card game releases, with their dates";
export const size = PICTURE;
export const contentType = "image/png";

export default function Image() {
  return homePicture();
}
