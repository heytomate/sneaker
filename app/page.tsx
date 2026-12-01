import ShoeStoreClient from "./components/ShoeStoreClient";
import { SHOES } from "./data/shoes";

export default function Home() {
  return <ShoeStoreClient shoes={SHOES} />;
}
