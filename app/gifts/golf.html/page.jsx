import SantaGolf from "./SantaGolf";

export const metadata = {
  title: "Santa's hole in one",
  description: "Let's play a round of golf! Merry Christmas, Dad!",
  robots: { index: false, follow: false }, // a personal gift, so keep it out of search
};

export const viewport = { themeColor: "#17506b" };

export default function GolfGiftPage() {
  return <SantaGolf />;
}
