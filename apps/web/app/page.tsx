import Workspace from "./workspace";
import type { Search } from "./sections";

export default async function Page({ searchParams }: { searchParams: Search }) {
  return <Workspace searchParams={searchParams} />;
}
