import SantaKitchen from "./SantaKitchen";

export const metadata = {
  title: "Santa's Christmas kitchen",
  description:
    "Let's go on another wine or food adventure! Merry Christmas, Mom!",
  robots: { index: false, follow: false }, // a personal gift, so keep it out of search
};

export const viewport = { themeColor: "#43142c" };

export default function KitchenGiftPage() {
  return <SantaKitchen />;
}
