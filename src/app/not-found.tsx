import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p className="lede">
        <Link href="/" prefetch={false}>See every upcoming card game release</Link>.
      </p>
    </>
  );
}
